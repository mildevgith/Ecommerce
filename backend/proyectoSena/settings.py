from pathlib import Path
import os
import dj_database_url
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("SECRET_KEY")

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

DEBUG = os.getenv("DEBUG", "False") == "True"

ALLOWED_HOSTS = [
    h.strip()
    for h in os.getenv("ALLOWED_HOSTS", "127.0.0.1,localhost,.onrender.com").split(",")
    if h.strip()
]


INSTALLED_APPS = [
    'jazzmin',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'whitenoise.runserver_nostatic',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'django.contrib.postgres',
    'tienda',
]


MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'proyectoSena.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

DATABASES = {
    'default': dj_database_url.config(
        default=os.getenv('DATABASE_URL'),
        conn_max_age=600
    )
}

if not DATABASES['default']:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }


STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

STATICFILES_STORAGE = 'whitenoise.storage.CompressedStaticFilesStorage'

STATICFILES_DIRS = []
local_static = BASE_DIR / 'static'
if local_static.exists():
    STATICFILES_DIRS.append(str(local_static))

if not STATIC_ROOT.exists():
    STATIC_ROOT.mkdir(parents=True, exist_ok=True)

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

CORS_ALLOW_ALL_ORIGINS = True


CORS_ALLOWED_ORIGINS = [
    "https://ecommerceexpomar.vercel.app",
    "https://ecommerce-expomar-12.vercel.app",
    "https://expomarket-pescados-mariscos.netlify.app",
    "http://localhost:5173",
]
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://ecommerce-dsr6.onrender.com",
    "https://ecommerceexpomar.vercel.app",
    "https://ecommerce-expomar-12.vercel.app",
]


REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.SessionAuthentication',
        'rest_framework.authentication.BasicAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ]
}


# Backend SMTP compatible con Render (EMAIL_HOST_*) y local (EMAIL_USER / EMAIL_PASS)
_raw_email_port = (os.getenv("EMAIL_PORT") or "587").strip()
_raw_email_password = (
    os.getenv("EMAIL_HOST_PASSWORD")
    or os.getenv("EMAIL_PASS")
    or ""
).replace(" ", "")

EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = (os.getenv("EMAIL_HOST") or "smtp.gmail.com").strip()
EMAIL_PORT = int(_raw_email_port) if _raw_email_port.isdigit() else 587
EMAIL_USE_TLS = (os.getenv("EMAIL_USE_TLS") or "True").strip().lower() == "true"
EMAIL_HOST_USER = (
    os.getenv("EMAIL_HOST_USER")
    or os.getenv("EMAIL_USER")
    or ""
).strip()
EMAIL_HOST_PASSWORD = _raw_email_password
DEFAULT_FROM_EMAIL = (
    os.getenv("DEFAULT_FROM_EMAIL")
    or (f"EXPOMARKET <{EMAIL_HOST_USER}>" if EMAIL_HOST_USER else "EXPOMARKET <no-reply@expomarket.local>")
).strip()
EMAIL_TIMEOUT = 15

JAZZMIN_SETTINGS = {
    "site_logo": "tienda/img/logo.png",
    "login_logo": "tienda/img/slogan.png",
    "login_logo_dark": "tienda/img/slogan.png",
    "site_icon": "tienda/img/logo.png",
    "site_brand": "EXPOMAR",
    "custom_css": "stylesmain.css",
    "site_title": "Expomarket | Operaciones",
    "site_header": "Expomarket",
    "welcome_sign": "Pescados y Mariscos Premium",
    "copyright": "Expomarket Grupo GRB",
    "search_model": ["tienda.tiendaproducto"],

    "topmenu_links": [
        {"name": "Panel Principal", "url": "admin:index", "permissions": ["auth.view_user"]},
        {"name": "Ver Tienda Virtual 🛒", "url": "https://ecommerce-expomar-12.vercel.app", "new_window": True},
    ],

    "show_sidebar": True,
    "navigation_expanded": True,

    "icons": {
        "auth": "fas fa-shield-alt",
        "auth.user": "fas fa-user-lock",
        "auth.Group": "fas fa-users",
        "tienda.profile": "fas fa-user-circle",
        "tienda.tiendacarrito": "fas fa-shopping-cart",
        "tienda.tiendacategoria": "fas fa-th-large",
        "tienda.tiendacliente": "fas fa-user-check",
        "tienda.tiendacupondescuento": "fas fa-ticket-alt",
        "tienda.tiendadetallepedido": "fas fa-search-plus",
        "tienda.tiendadetalleproducto": "fas fa-list-alt",
        "tienda.tiendahistorialestadopedido": "fas fa-route",
        "tienda.tiendainventario": "fas fa-boxes",
        "tienda.tiendaitemcarrito": "fas fa-cart-plus",
        "tienda.tiendametodopago": "fas fa-credit-card",
        "tienda.tiendapago": "fas fa-check-circle",
        "tienda.tiendapedido": "fas fa-truck-loading",
        "tienda.tiendaproducto": "fas fa-fish",
        "tienda.tiendaresenaproducto": "fas fa-comments-dollar",
    },

    "changeform_format": "horizontal_tabs",
}

JAZZMIN_UI_TWEAKS = {
    "default_theme_mode": "false",
    "theme": "litera",
}
LANGUAGE_CODE = 'es-CO'
