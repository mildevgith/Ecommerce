from django.urls import path, include
from rest_framework.routers import DefaultRouter
from django.http import HttpResponse
from .views import (
    AuthRegisterView,
    AuthVerifyView,
    ProductCatalogViewSet,
    CrearPedidoView,
    CategoryViewSet,
    OrderViewSet,
    BannerViewSet,
    RecetaViewSet,
    ValidarCuponView,
    RegistrarSuscripcionView,
    SolicitarRecuperacionView,
    ConfirmarRecuperacionView,
    GoogleLoginView,
)


def politica_privacidad(request):
    return HttpResponse(
        "<h1>Política de Privacidad - EXPOMARKET</h1>"
        "<p>EXPOMARKET utiliza los datos básicos de Google (nombre y correo electrónico) "
        "únicamente para autenticar usuarios y gestionar pedidos dentro de la plataforma.</p>"
    )


router = DefaultRouter()
router.register(r"banners", BannerViewSet, basename="banner")
router.register(r"productos", ProductCatalogViewSet, basename="producto")
router.register(r"categorias", CategoryViewSet, basename="categoria")
router.register(r"pedidos", OrderViewSet, basename="pedido")
router.register(r"recetas", RecetaViewSet, basename="receta")

urlpatterns = [
    # Rutas del Router de DRF
    path("", include(router.urls)),

    # Pedidos (si quieres mantener esta vista explícita)
    path("pedidos/crear/", CrearPedidoView.as_view(), name="crear-pedido"),

    # Autenticación
    path("auth/register/", AuthRegisterView.as_view(), name="auth_register"),
    path("auth/login/", AuthVerifyView.as_view(), name="auth_login"),
    path("auth/google/", GoogleLoginView.as_view(), name="google-login"),
    path("auth/password-reset/request/", SolicitarRecuperacionView.as_view(), name="password-reset-request"),
    path("auth/password-reset/confirm/", ConfirmarRecuperacionView.as_view(), name="password-reset-confirm"),

    # Funcionalidades del Ecommerce
    path("validar-cupon/", ValidarCuponView.as_view(), name="validar-cupon"),
    path("suscripcion/", RegistrarSuscripcionView.as_view(), name="suscripcion"),
]
