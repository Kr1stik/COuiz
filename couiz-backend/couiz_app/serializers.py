from rest_framework import serializers
from .models import User, CodeSnippet, Quiz, Question, Choice, QuizAttempt

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'display_name', 'total_xp', 'current_streak', 'highest_streak']
        read_only_fields = ['id', 'username', 'email', 'total_xp', 'current_streak', 'highest_streak']

class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ['id', 'text', 'is_correct']

class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'choices']

class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'snippet', 'questions', 'created_at']

class CodeSnippetSerializer(serializers.ModelSerializer):
    quiz = QuizSerializer(read_only=True)

    class Meta:
        model = CodeSnippet
        fields = ['id', 'user', 'language', 'code_content', 'ai_explanation', 'quiz', 'created_at']
        read_only_fields = ['id', 'user', 'ai_explanation', 'created_at']

class QuizAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizAttempt
        fields = ['id', 'user', 'quiz', 'score', 'earned_xp', 'completed_at']
        read_only_fields = ['id', 'user', 'earned_xp', 'completed_at']
