from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
class Command(BaseCommand):
    help = 'Create administrator/content-manager groups with least-privilege model permissions.'
    def handle(self,*args,**options):
        for name,models in [('Administrator',['scholarship','resource','notification']),('Content Manager',['scholarship','resource'])]:
            group,_=Group.objects.get_or_create(name=name)
            group.permissions.set(Permission.objects.filter(content_type__app_label='api',content_type__model__in=models))
        Group.objects.get_or_create(name='Student')
        self.stdout.write(self.style.SUCCESS('Roles configured. Assign staff access separately when appropriate.'))
