import logging
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.contrib.auth import get_user_model
from .models import CodeSnippet, Quiz, Question, Choice, QuizAttempt
from .serializers import (
    CodeSnippetSerializer, 
    QuizAttemptSerializer, 
    UserSerializer,
    QuizSerializer
)
from .ai_service import generate_ai_explanation_and_quiz

logger = logging.getLogger(__name__)
User = get_user_model()

def get_or_create_demo_user():
    user, created = User.objects.get_or_create(
        username='demouser',
        defaults={'email': 'demo@couiz.app', 'total_xp': 0, 'current_streak': 0, 'highest_streak': 0}
    )
    return user

class CodeSnippetViewSet(viewsets.ModelViewSet):
    serializer_class = CodeSnippetSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        # Return all snippets ordered by newest first to ensure detail lookups never 404
        return CodeSnippet.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else get_or_create_demo_user()
        # Fast creation: ONLY save to database and return immediately
        serializer.save(user=user, ai_explanation=None)

    @action(detail=True, methods=['post'])
    def generate_ai(self, request, pk=None):
        try:
            snippet = self.get_object()
        except Exception as e:
            return Response(
                {'detail': f'Snippet #{pk} not found in database.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Requirement 4: Real Gemini API call with 60s timeout; 502 Bad Gateway status on upstream failure
        try:
            explanation, questions_data = generate_ai_explanation_and_quiz(snippet.language, snippet.code_content)
        except Exception as e:
            error_msg = str(e)
            logger.error(f"[Backend AI Error] Snippet #{pk} Failure: {error_msg}")
            return Response(
                {'detail': f'Upstream Gemini AI Gateway Error: {error_msg}'},
                status=status.HTTP_502_BAD_GATEWAY
            )

        snippet.ai_explanation = explanation
        snippet.save()

        # Recreate or update Quiz with 10 questions
        Quiz.objects.filter(snippet=snippet).delete()
        quiz = Quiz.objects.create(snippet=snippet)
        for q_item in questions_data:
            q_obj = Question.objects.create(quiz=quiz, text=q_item['text'])
            for choice_item in q_item['choices']:
                Choice.objects.create(
                    question=q_obj,
                    text=choice_item['text'],
                    is_correct=choice_item.get('is_correct', False)
                )

        serializer = self.get_serializer(snippet)
        return Response(serializer.data, status=status.HTTP_200_OK)

class QuizAttemptViewSet(viewsets.ModelViewSet):
    serializer_class = QuizAttemptSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        user = self.request.user if self.request.user.is_authenticated else get_or_create_demo_user()
        return QuizAttempt.objects.filter(user=user).order_by('-completed_at')

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else get_or_create_demo_user()
        score = serializer.validated_data.get('score', 100)
        earned_xp = serializer.validated_data.get('earned_xp', score * 10)

        # Update user total XP and streak dynamically
        user.total_xp += earned_xp
        user.current_streak += 1
        if user.current_streak > user.highest_streak:
            user.highest_streak = user.current_streak
        user.save()

        serializer.save(user=user, earned_xp=earned_xp)

class UserProfileView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        user = request.user if request.user.is_authenticated else get_or_create_demo_user()
        serializer = UserSerializer(user)
        return Response(serializer.data)

    def patch(self, request):
        user = request.user if request.user.is_authenticated else get_or_create_demo_user()
        display_name = request.data.get('display_name')
        if display_name is not None:
            user.display_name = display_name
            user.save()
        serializer = UserSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)
