from django.contrib import admin
from django.utils.html import format_html

from .models import (
    TiendaCliente,
    TiendaCategoria,
    TiendaProducto,
    TiendaCarrito,
    TiendaItemcarrito,
    TiendaPedido,
    TiendaDetallepedido,
    TiendaHistorialestadopedido,
    TiendaMetodopago,
    TiendaPago,
    TiendaDetalleproducto,
    TiendaInventario,
    TiendaResenaproducto,
    TiendaCupondescuento,
    UserOTP,
    Profile,
    TiendaBanner,
    Receta,
    TiendaSuscripcion,
)


@admin.register(TiendaCupondescuento)
class TiendaCupondescuentoAdmin(admin.ModelAdmin):
    list_display = ('codigo', 'porcentaje_descuento', 'activo', 'fecha_expiracion')
    list_editable = ('activo',)
    search_fields = ('codigo',)
    list_filter = ('activo', 'fecha_expiracion')
    actions = ['activar_cupones', 'desactivar_cupones']

    @admin.action(description='Activar cupones seleccionados')
    def activar_cupones(self, request, queryset):
        updated = queryset.update(activo=True)
        self.message_user(request, f'{updated} cupón(es) activado(s).')

    @admin.action(description='Desactivar cupones seleccionados')
    def desactivar_cupones(self, request, queryset):
        updated = queryset.update(activo=False)
        self.message_user(request, f'{updated} cupón(es) desactivado(s).')


@admin.register(TiendaSuscripcion)
class TiendaSuscripcionAdmin(admin.ModelAdmin):
    list_display = ('email', 'fecha_suscripcion')
    search_fields = ('email',)
    list_filter = ('fecha_suscripcion',)
    date_hierarchy = 'fecha_suscripcion'


@admin.register(TiendaCliente)
class TiendaClienteAdmin(admin.ModelAdmin):
    list_display = ('user', 'ciudad', 'departamento', 'telefono', 'nombre', 'apellido')
    list_filter = ('ciudad', 'departamento')
    search_fields = ('user__username', 'telefono', 'nombre', 'apellido')


@admin.register(TiendaCategoria)
class TiendaCategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'categoria_padre', 'activo', 'orden')
    list_filter = ('activo', 'categoria_padre')
    search_fields = ('nombre', 'descripcion')
    list_editable = ('activo', 'orden')
    prepopulated_fields = {'slug': ('nombre',)}
    fieldsets = (
        ('Información Principal', {
            'fields': ('nombre', 'descripcion', 'slug', 'imagen', 'categoria_padre')
        }),
        ('Configuración y Estado', {
            'fields': ('activo', 'orden')
        }),
        ('SEO (Posicionamiento en Google)', {
            'fields': ('meta_titulo', 'meta_descripcion'),
            'classes': ('collapse',),
        }),
    )


@admin.register(TiendaProducto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'precio', 'stock', 'estado_stock', 'categoria', 'en_oferta')
    list_editable = ('precio', 'stock', 'en_oferta')
    list_filter = ('categoria', 'en_oferta', 'fecha_creacion')
    search_fields = ('nombre',)
    list_per_page = 25
    actions = ['activar_oferta', 'quitar_oferta', 'marcar_sin_stock']

    @admin.display(description='Estado stock')
    def estado_stock(self, obj):
        cantidad = getattr(obj, 'stock', 0) or 0
        if cantidad <= 0:
            color, texto = '#DC2626', 'Agotado'
        elif cantidad <= 100:
            color, texto = '#D97706', 'Stock bajo'
        else:
            color, texto = '#0F766E', 'Disponible'
        return format_html(
            '<span style="background:{};color:#fff;padding:2px 8px;'
            'border-radius:999px;font-size:11px;font-weight:600;">{}</span>',
            color,
            texto,
        )

    @admin.action(description='Activar oferta en productos seleccionados')
    def activar_oferta(self, request, queryset):
        updated = queryset.update(en_oferta=True)
        self.message_user(request, f'{updated} producto(s) marcados en oferta.')

    @admin.action(description='Quitar oferta en productos seleccionados')
    def quitar_oferta(self, request, queryset):
        updated = queryset.update(en_oferta=False)
        self.message_user(request, f'Se quitó la oferta a {updated} producto(s).')

    @admin.action(description='Dejar stock en 0 (agotado)')
    def marcar_sin_stock(self, request, queryset):
        updated = queryset.update(stock=0)
        self.message_user(request, f'{updated} producto(s) marcados como agotados.')


class TiendaDetallepedidoInline(admin.TabularInline):
    model = TiendaDetallepedido
    extra = 0
    readonly_fields = ['nombre_producto', 'cantidad', 'precio_unitario', 'subtotal_item']


class TiendaHistorialestadopedidoInline(admin.TabularInline):
    model = TiendaHistorialestadopedido
    extra = 0


@admin.register(TiendaPedido)
class TiendaPedidoAdmin(admin.ModelAdmin):
    list_display = ['id', 'cliente', 'email_contacto', 'creado_en', 'total', 'estado_pago', 'estado_actual']
    list_filter = ['estado_pago', 'estado_actual', 'creado_en']
    search_fields = ['email_contacto', 'transaccion_id']
    ordering = ['-creado_en']
    date_hierarchy = 'creado_en'
    inlines = [TiendaDetallepedidoInline, TiendaHistorialestadopedidoInline]


@admin.register(TiendaInventario)
class TiendaInventarioAdmin(admin.ModelAdmin):
    list_display = ('producto', 'cantidad_actual', 'actualizado')
    list_editable = ('cantidad_actual',)
    search_fields = ('producto__nombre',)


@admin.register(TiendaPago)
class TiendaPagoAdmin(admin.ModelAdmin):
    list_display = ('referencia', 'pedido', 'metodo', 'estado', 'fecha_pago')
    list_filter = ('estado', 'metodo')
    search_fields = ('referencia', 'pedido__id')


@admin.register(Receta)
class RecetaAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'categoria', 'tiempo', 'porciones')
    search_fields = ('titulo', 'categoria')


@admin.register(TiendaBanner)
class TiendaBannerAdmin(admin.ModelAdmin):
    list_display = ('id', 'titulo', 'activo', 'fecha_creacion')
    list_editable = ('activo',)


admin.site.register(TiendaCarrito)
admin.site.register(TiendaItemcarrito)
admin.site.register(TiendaDetallepedido)
admin.site.register(TiendaHistorialestadopedido)
admin.site.register(TiendaMetodopago)
admin.site.register(TiendaDetalleproducto)
admin.site.register(TiendaResenaproducto)
admin.site.register(UserOTP)
admin.site.register(Profile)
