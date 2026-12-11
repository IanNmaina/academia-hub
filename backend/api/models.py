from django.conf import settings
from django.db import models
class Scholarship(models.Model):
    title = models.CharField(max_length=240)
    provider = models.CharField(max_length=200)
    description = models.TextField()
    country = models.CharField(max_length=100)
    study_destination = models.CharField(max_length=100, blank=True)
    level = models.CharField(max_length=50)
    field_of_study = models.CharField(max_length=150, blank=True)
    funding = models.CharField(max_length=100)
    funding_amount = models.CharField(max_length=150, blank=True)
    category = models.CharField(max_length=100)
    eligibility = models.TextField()
    academic_requirements = models.TextField(blank=True)
    documents = models.JSONField(default=list)
    opens_on = models.DateField(null=True, blank=True)
    deadline = models.DateField()
    instructions = models.TextField(blank=True)
    official_url = models.URLField(blank=True)
    featured = models.BooleanField(default=False)
    published = models.BooleanField(default=False)
    is_sample = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        ordering = ['deadline', 'id']
        indexes = [models.Index(fields=['published', 'deadline']), models.Index(fields=['level', 'country'])]
    def __str__(self): return self.title
class SavedScholarship(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    scholarship = models.ForeignKey(Scholarship, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['user','scholarship'], name='unique_saved_scholarship')]
        ordering = ['-created_at']
class Application(models.Model):
    STATUSES = [(x,x) for x in ['Interested','Preparing','Ready to Apply','Submitted','Under Review','Successful','Unsuccessful']]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    scholarship = models.ForeignKey(Scholarship, on_delete=models.CASCADE)
    status = models.CharField(max_length=30, choices=STATUSES, default='Interested')
    notes = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['user','scholarship'], name='unique_application')]
        ordering = ['-updated_at']
class Resource(models.Model):
    title = models.CharField(max_length=240)
    slug = models.SlugField(unique=True)
    category = models.CharField(max_length=100)
    content = models.TextField()
    published = models.BooleanField(default=False)
    class Meta: ordering = ['title']
class Notification(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    message = models.CharField(max_length=500)
    read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ['-created_at']
