import { pool } from './src/db.js';

// Datos de las FAQs hardcodeadas del archivo FaqPage.jsx
const faqsData = [
    {
        titulo: "¿Cómo puedo hacer una reserva?",
        categoria: "reservas",
        contenido: "Hacer una reserva es muy simple. Sigue estos pasos:",
        orden: 0,
        detalles: {
            details: [
                "Busca el salón que te guste usando nuestros filtros",
                "Selecciona la fecha y horario disponible",
                "Completa los datos del evento",
                "Revisa el resumen y términos",
                "Realiza el pago seguro",
                "¡Listo! Recibirás confirmación por email"
            ],
            bgClass: "bg-emerald-50"
        }
    },
    {
        titulo: "¿Puedo cancelar mi reserva?",
        categoria: "reservas",
        contenido: "Sí, puedes cancelar tu reserva según nuestra política:",
        orden: 1,
        detalles: {
            details: [
                { text: "Más de 30 días: Reembolso del 100%", color: "bg-green-500" },
                { text: "15-30 días: Reembolso del 75%", color: "bg-yellow-500" },
                { text: "7-14 días: Reembolso del 50%", color: "bg-orange-500" },
                { text: "Menos de 7 días: Sin reembolso", color: "bg-red-500" }
            ],
            extra: "Para cancelar, ve a 'Mis Reservas' y selecciona 'Cancelar Reserva'.",
            bgClass: "bg-yellow-50"
        }
    },
    {
        titulo: "¿Qué incluye el precio de la reserva?",
        categoria: "reservas",
        contenido: "El precio base incluye:",
        orden: 2,
        detalles: {
            details: [
                "Uso del salón por las horas contratadas",
                "Mobiliario básico (mesas, sillas)",
                "Servicios básicos (luz, agua, limpieza)",
                "Estacionamiento (cuando esté disponible)"
            ],
            extra: "Servicios adicionales como catering, decoración, sonido o seguridad se cotizan por separado.",
            bgClass: "bg-blue-50"
        }
    },
    {
        titulo: "¿Qué necesito para publicar mi salón?",
        categoria: "publicar",
        contenido: "",
        orden: 3,
        detalles: {
            sections: [
                {
                    title: "📋 Documentación",
                    items: [
                        "Habilitación municipal vigente",
                        "Seguro de responsabilidad civil",
                        "Certificado de bomberos (si aplica)"
                    ]
                },
                {
                    title: "📸 Contenido",
                    items: [
                        "Mínimo 10 fotos profesionales",
                        "Descripción detallada del espacio",
                        "Capacidad máxima",
                        "Precios y disponibilidad"
                    ]
                }
            ],
            bgClass: "bg-purple-50"
        }
    },
    {
        titulo: "¿Cuánto cuesta publicar en Eventum?",
        categoria: "publicar",
        contenido: "¡GRATIS! Publicar tu salón no tiene costo",
        orden: 4,
        detalles: {
            details: [
                "Sin costos de publicación",
                "Sin mensualidades",
                "Solo pagas cuando generas ingresos",
                "Cobramos después de que recibas tu pago"
            ],
            extra: "Solo cobramos una comisión del 8% sobre cada reserva confirmada.",
            bgClass: "bg-green-50"
        }
    },
    {
        titulo: "¿Qué métodos de pago aceptan?",
        categoria: "pagos",
        contenido: "",
        orden: 5,
        detalles: {
            sections: [
                {
                    title: "Tarjetas",
                    icon: "fas fa-credit-card text-indigo-600 mr-2",
                    items: [
                        "Visa, Mastercard, American Express",
                        "Hasta 12 cuotas sin interés",
                        "Tarjetas de débito"
                    ]
                },
                {
                    title: "Digital",
                    icon: "fas fa-mobile-alt text-indigo-600 mr-2",
                    items: [
                        "Transferencia bancaria",
                        "Mercado Pago",
                        "Billeteras digitales"
                    ]
                }
            ],
            extra: "Todos los pagos son procesados de forma segura",
            bgClass: "bg-indigo-50"
        }
    },
    {
        titulo: "¿Cómo cambio mi contraseña?",
        categoria: "cuenta",
        contenido: "Para cambiar tu contraseña:",
        orden: 6,
        detalles: {
            details: [
                "Ve a tu Panel de Usuario",
                "Haz clic en Configuración",
                "Selecciona Cambiar Contraseña",
                "Ingresa tu contraseña actual",
                "Escribe tu nueva contraseña (mínimo 8 caracteres)",
                "Confirma los cambios"
            ],
            extra: "Si olvidaste tu contraseña, usa la opción '¿Olvidaste tu contraseña?' en el login.",
            bgClass: "bg-orange-50"
        }
    },
    {
        titulo: "¿Cómo actualizo mi información personal?",
        categoria: "cuenta",
        contenido: "Puedes actualizar tu información en cualquier momento:",
        orden: 7,
        detalles: {
            details: [
                "Accede a tu Panel de Usuario",
                "Ve a la sección Mi Perfil",
                "Edita los campos que necesites cambiar",
                "Guarda los cambios"
            ],
            extra: "Nota: Algunos cambios pueden requerir verificación por email.",
            bgClass: "bg-teal-50"
        }
    }
];

async function seedFaqs() {
    try {
        console.log('🌱 Iniciando seed de FAQs...\n');

        // Verificar si ya hay FAQs en la base de datos
        const { rows: existingFaqs } = await pool.query('SELECT COUNT(*) FROM preguntas_frecuentes');
        const count = parseInt(existingFaqs[0].count);

        if (count > 0) {
            console.log(`⚠️  Ya existen ${count} FAQs en la base de datos.`);
            console.log('¿Desea eliminarlas y recrearlas? (Ctrl+C para cancelar)\n');

            // Esperar 3 segundos antes de continuar
            await new Promise(resolve => setTimeout(resolve, 3000));

            await pool.query('DELETE FROM preguntas_frecuentes');
            console.log('🗑️  FAQs anteriores eliminadas\n');
        }

        // Insertar las FAQs
        let insertadas = 0;

        for (const faq of faqsData) {
            const { rows } = await pool.query(
                `INSERT INTO preguntas_frecuentes 
         (titulo, categoria, contenido, orden, activa, detalles)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, titulo`,
                [
                    faq.titulo,
                    faq.categoria,
                    faq.contenido,
                    faq.orden,
                    true,
                    JSON.stringify(faq.detalles)
                ]
            );

            insertadas++;
            console.log(`✅ [${insertadas}/${faqsData.length}] ${rows[0].titulo}`);
        }

        console.log(`\n🎉 Seed completado exitosamente!`);
        console.log(`📊 ${insertadas} FAQs insertadas en la base de datos\n`);

        // Mostrar resumen por categoría
        const { rows: resumen } = await pool.query(`
      SELECT categoria, COUNT(*) as total
      FROM preguntas_frecuentes
      GROUP BY categoria
      ORDER BY categoria
    `);

        console.log('Resumen por categoría:');
        resumen.forEach(cat => {
            console.log(`  - ${cat.categoria}: ${cat.total} FAQs`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error en seed de FAQs:', error.message);
        console.error(error);
        process.exit(1);
    }
}

seedFaqs();
