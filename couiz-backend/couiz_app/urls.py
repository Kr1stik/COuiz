from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from .views import CodeSnippetViewSet, QuizAttemptViewSet, UserProfileView

router = DefaultRouter()
router.register(r'snippets', CodeSnippetViewSet, basename='snippet')
router.register(r'quiz-attempts', QuizAttemptViewSet, basename='quiz-attempt')

urlpatterns = [
    path('', include(router.urls)),
    path('profile/', UserProfileView.as_view(), name='user-profile'),
    path('auth/token/', obtain_auth_token, name='api-token-auth'),
]
