from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    display_name = models.CharField(max_length=150, blank=True, null=True)
    total_xp = models.IntegerField(default=0)
    current_streak = models.IntegerField(default=0)
    highest_streak = models.IntegerField(default=0)
    
    def __str__(self):
        return self.display_name or self.username

class CodeSnippet(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='snippets')
    language = models.CharField(max_length=50)
    code_content = models.TextField()
    ai_explanation = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Quiz(models.Model):
    snippet = models.OneToOneField(CodeSnippet, on_delete=models.CASCADE, related_name='quiz')
    created_at = models.DateTimeField(auto_now_add=True)

class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField()

class Choice(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='choices')
    text = models.CharField(max_length=255)
    is_correct = models.BooleanField(default=False)

class QuizAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attempts')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='attempts')
    score = models.IntegerField()
    earned_xp = models.IntegerField()
    completed_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)
        if is_new:
            self.user.total_xp += self.earned_xp
            self.user.save()