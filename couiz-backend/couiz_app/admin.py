from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, CodeSnippet, Quiz, Question, Choice, QuizAttempt

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'total_xp', 'current_streak', 'highest_streak', 'is_staff')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Gamification Stats', {'fields': ('total_xp', 'current_streak', 'highest_streak')}),
    )

@admin.register(CodeSnippet)
class CodeSnippetAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'language', 'created_at')
    list_filter = ('language', 'created_at')
    search_fields = ('code_content', 'ai_explanation', 'user__username')

class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1

@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('id', 'snippet', 'created_at')
    inlines = [QuestionInline]

class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 4

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'quiz', 'text')
    inlines = [ChoiceInline]

@admin.register(Choice)
class ChoiceAdmin(admin.ModelAdmin):
    list_display = ('id', 'question', 'text', 'is_correct')
    list_filter = ('is_correct',)

@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'quiz', 'score', 'earned_xp', 'completed_at')
    list_filter = ('completed_at',)
    search_fields = ('user__username',)
