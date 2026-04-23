#!/usr/bin/env python3
"""Generate deployment guide PDF for Mundial 2026 Panini App"""

import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'skills/pdf/scripts'))
from pdf import install_font_fallback

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, cm
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

# ━━ Font Registration ━━
pdfmetrics.registerFont(TTFont('LiberationSans', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'))
pdfmetrics.registerFont(TTFont('LiberationSansBold', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('LiberationSerif', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'))
pdfmetrics.registerFont(TTFont('LiberationSerifBold', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuMono', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuMonoBold', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))

registerFontFamily('LiberationSans', normal='LiberationSans', bold='LiberationSansBold')
registerFontFamily('LiberationSerif', normal='LiberationSerif', bold='LiberationSerifBold')
registerFontFamily('DejaVuMono', normal='DejaVuMono', bold='DejaVuMonoBold')

install_font_fallback()

# ━━ Color Palette ━━
ACCENT = colors.HexColor('#24738d')
TEXT_PRIMARY = colors.HexColor('#222325')
TEXT_MUTED = colors.HexColor('#7c8389')
BG_SURFACE = colors.HexColor('#d9dde1')
BG_PAGE = colors.HexColor('#eff1f2')
BLUE_ACCENT = colors.HexColor('#2563eb')
GREEN_ACCENT = colors.HexColor('#059669')
ORANGE_ACCENT = colors.HexColor('#d97706')

TABLE_HEADER_COLOR = ACCENT
TABLE_HEADER_TEXT = colors.white
TABLE_ROW_EVEN = colors.white
TABLE_ROW_ODD = BG_SURFACE

# ━━ Page setup ━━
PAGE_W, PAGE_H = A4
LEFT_M = 1.0 * inch
RIGHT_M = 1.0 * inch
TOP_M = 0.8 * inch
BOTTOM_M = 0.8 * inch
CONTENT_W = PAGE_W - LEFT_M - RIGHT_M

OUTPUT_PATH = '/home/z/my-project/download/Guia-Deploy-Mundial2026.pdf'

# ━━ Styles ━━
styles = getSampleStyleSheet()

cover_title = ParagraphStyle(
    name='CoverTitle', fontName='LiberationSans', fontSize=36, leading=44,
    textColor=ACCENT, alignment=TA_LEFT, spaceAfter=12
)

cover_subtitle = ParagraphStyle(
    name='CoverSubtitle', fontName='LiberationSans', fontSize=16, leading=22,
    textColor=TEXT_MUTED, alignment=TA_LEFT, spaceAfter=8
)

cover_author = ParagraphStyle(
    name='CoverAuthor', fontName='LiberationSans', fontSize=13, leading=18,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT
)

h1_style = ParagraphStyle(
    name='H1', fontName='LiberationSans', fontSize=22, leading=28,
    textColor=ACCENT, alignment=TA_LEFT, spaceBefore=18, spaceAfter=10
)

h2_style = ParagraphStyle(
    name='H2', fontName='LiberationSans', fontSize=16, leading=22,
    textColor=BLUE_ACCENT, alignment=TA_LEFT, spaceBefore=14, spaceAfter=8
)

h3_style = ParagraphStyle(
    name='H3', fontName='LiberationSans', fontSize=13, leading=18,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceBefore=10, spaceAfter=6
)

body_style = ParagraphStyle(
    name='Body', fontName='LiberationSerif', fontSize=11, leading=17,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceAfter=6,
    wordWrap='CJK'
)

bullet_style = ParagraphStyle(
    name='Bullet', fontName='LiberationSerif', fontSize=11, leading=17,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceAfter=4,
    leftIndent=20, bulletIndent=8, wordWrap='CJK'
)

code_style = ParagraphStyle(
    name='Code', fontName='DejaVuMono', fontSize=9.5, leading=14,
    textColor=colors.HexColor('#1e293b'), alignment=TA_LEFT,
    spaceAfter=6, leftIndent=16, backColor=colors.HexColor('#f8fafc'),
    borderPadding=8, wordWrap='CJK'
)

note_style = ParagraphStyle(
    name='Note', fontName='LiberationSerif', fontSize=10.5, leading=16,
    textColor=ORANGE_ACCENT, alignment=TA_LEFT, spaceAfter=6,
    leftIndent=12, wordWrap='CJK'
)

header_cell_style = ParagraphStyle(
    name='HeaderCell', fontName='LiberationSans', fontSize=10.5,
    textColor=colors.white, alignment=TA_CENTER
)

cell_style = ParagraphStyle(
    name='Cell', fontName='LiberationSerif', fontSize=10,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    wordWrap='CJK'
)

cell_center = ParagraphStyle(
    name='CellCenter', fontName='LiberationSerif', fontSize=10,
    textColor=TEXT_PRIMARY, alignment=TA_CENTER,
    wordWrap='CJK'
)

footer_style = ParagraphStyle(
    name='Footer', fontName='LiberationSans', fontSize=9,
    textColor=TEXT_MUTED, alignment=TA_CENTER
)

step_num_style = ParagraphStyle(
    name='StepNum', fontName='LiberationSans', fontSize=28, leading=34,
    textColor=ACCENT, alignment=TA_LEFT
)

# ━━ Helper functions ━━
def h1(text):
    return Paragraph(f'<b>{text}</b>', h1_style)

def h2(text):
    return Paragraph(f'<b>{text}</b>', h2_style)

def h3(text):
    return Paragraph(f'<b>{text}</b>', h3_style)

def body(text):
    return Paragraph(text, body_style)

def bullet(text):
    return Paragraph(f'- {text}', bullet_style)

def code(text):
    return Paragraph(text, code_style)

def note(text):
    return Paragraph(f'<b>Nota:</b> {text}', note_style)

def spacer(h=12):
    return Spacer(1, h)

def hr():
    return HRFlowable(width='100%', thickness=0.5, color=BG_SURFACE, spaceAfter=10, spaceBefore=10)

def make_table(headers, rows, col_widths=None):
    data = []
    header_row = [Paragraph(f'<b>{h}</b>', header_cell_style) for h in headers]
    data.append(header_row)
    for row in rows:
        data.append([Paragraph(str(c), cell_style) for c in row])

    if col_widths is None:
        col_widths = [CONTENT_W / len(headers)] * len(headers)

    t = Table(data, colWidths=col_widths, hAlign='CENTER')
    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), TABLE_HEADER_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), TABLE_HEADER_TEXT),
        ('GRID', (0, 0), (-1, -1), 0.5, TEXT_MUTED),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]
    for i in range(1, len(data)):
        bg = TABLE_ROW_EVEN if i % 2 == 1 else TABLE_ROW_ODD
        style_cmds.append(('BACKGROUND', (0, i), (-1, i), bg))
    t.setStyle(TableStyle(style_cmds))
    return t


# ━━ Build Document ━━
doc = SimpleDocTemplate(
    OUTPUT_PATH,
    pagesize=A4,
    leftMargin=LEFT_M, rightMargin=RIGHT_M,
    topMargin=TOP_M, bottomMargin=BOTTOM_M,
    title='Guia Deploy Mundial 2026 Panini App',
    author='by Oliver R with GLM',
    creator='Z.ai'
)

story = []

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# COVER PAGE
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(Spacer(1, 2.5 * inch))

# Decorative line
story.append(HRFlowable(width='30%', thickness=3, color=ACCENT, spaceAfter=20))

story.append(Paragraph('<b>Guia de Deploy</b>', cover_title))
story.append(Paragraph('<b>Mundial 2026 - Mi Album Panini</b>', ParagraphStyle(
    name='CoverTitle2', fontName='LiberationSans', fontSize=20, leading=26,
    textColor=BLUE_ACCENT, alignment=TA_LEFT, spaceAfter=20
)))

story.append(HRFlowable(width='50%', thickness=0.5, color=BG_SURFACE, spaceAfter=30))

story.append(Paragraph('Como publicar tu app de forma gratuita en internet', cover_subtitle))
story.append(Paragraph('para que todos tus amigos puedan usarla 24/7', cover_subtitle))
story.append(Spacer(1, 40))

# Info box
info_data = [
    [Paragraph('<b>Servicio</b>', header_cell_style), Paragraph('<b>Costo</b>', header_cell_style), Paragraph('<b>Que ofrece</b>', header_cell_style)],
    [Paragraph('Vercel', cell_center), Paragraph('Gratis', cell_center), Paragraph('Hosting web, deploy automatico, dominio', cell_style)],
    [Paragraph('Supabase', cell_center), Paragraph('Gratis', cell_center), Paragraph('Base de datos PostgreSQL, API, autenticacion', cell_style)],
    [Paragraph('GitHub', cell_center), Paragraph('Gratis', cell_center), Paragraph('Control de versiones, repo del codigo', cell_style)],
]
info_table = Table(info_data, colWidths=[100, 70, CONTENT_W - 170], hAlign='LEFT')
info_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), ACCENT),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('GRID', (0, 0), (-1, -1), 0.5, TEXT_MUTED),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ('LEFTPADDING', (0, 0), (-1, -1), 8),
    ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ('TOPPADDING', (0, 0), (-1, -1), 6),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ('BACKGROUND', (0, 1), (-1, 1), colors.white),
    ('BACKGROUND', (0, 2), (-1, 2), BG_SURFACE),
    ('BACKGROUND', (0, 3), (-1, 3), colors.white),
]))
story.append(info_table)

story.append(Spacer(1, 60))
story.append(Paragraph('<b>by Oliver R with GLM</b>', ParagraphStyle(
    name='CoverCredit', fontName='LiberationSans', fontSize=12, leading=16,
    textColor=TEXT_MUTED, alignment=TA_LEFT
)))

story.append(PageBreak())

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 1: INTRODUCCION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('1. Introduccion'))

story.append(body(
    'Esta guia te explica paso a paso como publicar tu aplicacion del Album Panini Mundial 2026 '
    'en internet de forma completamente gratuita. Al terminar, tendras un link permanente que puedes '
    'compartir con tus amigos para que todos lleven su propio album de figuritas simultaneamente, '
    'sin que se pierdan los datos y disponible las 24 horas del dia, los 7 dias de la semana.'
))

story.append(body(
    'Actualmente, la app corre en un servidor temporal de desarrollo. Eso significa que los datos '
    '(usuarios, figuritas coleccionadas) pueden perderse si el servidor se reinicia. Con el deploy '
    'de produccion que vamos a configurar, la base de datos sera persistente y la aplicacion estara '
    'siempre online, sin importar si cierras esta conversacion o no.'
))

story.append(spacer(8))
story.append(note('No necesitas experiencia previa con deploy o servidores. Esta guia esta disenada para ser seguida paso a paso, incluso si nunca has publicado una pagina web antes.'))
story.append(spacer(12))

story.append(h2('1.1 Que vamos a usar'))

story.append(body(
    'La arquitectura de produccion utiliza tres servicios gratuitos que trabajan juntos. '
    'A continuacion se describe cada uno con su funcion especifica dentro del proyecto:'
))

story.append(make_table(
    ['Servicio', 'Funcion en el proyecto', 'Limite gratuito'],
    [
        ['GitHub', 'Almacenar el codigo fuente de la app', 'Ilimitado (publico)'],
        ['Vercel', 'Ejecutar la app web y servirla al mundo', '100 GB/mes de ancho de banda'],
        ['Supabase', 'Base de datos PostgreSQL persistente', '500 MB de almacenamiento'],
    ],
    [90, 230, CONTENT_W - 320]
))

story.append(spacer(12))

story.append(h2('1.2 Que necesitas antes de empezar'))

story.append(body(
    'Antes de comenzar con los pasos de deploy, asegurate de tener lo siguiente listo. '
    'No necesitas instalar nada complicado en tu computadora:'
))

story.append(bullet('Una cuenta de <b>GitHub</b> (gratis): github.com'))
story.append(bullet('Una cuenta de <b>Vercel</b> (gratis): vercel.com'))
story.append(bullet('Una cuenta de <b>Supabase</b> (gratis): supabase.com'))
story.append(bullet('<b>Node.js</b> instalado en tu computadora (version 18 o superior): nodejs.org'))
story.append(bullet('<b>Git</b> instalado: git-scm.com'))
story.append(bullet('El codigo fuente de la app (el proyecto que creamos juntos)'))

story.append(spacer(6))
story.append(note('Si no tienes Node.js o Git instalados, descargalos de los sitios oficiales. Son instaladores normales como cualquier otro programa.'))

story.append(spacer(18))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 2: PASO 1 - GITHUB
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('2. Paso 1 - Subir el codigo a GitHub'))

story.append(body(
    'El primer paso es subir tu codigo a GitHub. Esto es necesario porque Vercel se conecta '
    'automaticamente a tu repositorio de GitHub y cada vez que hagas un cambio en el codigo, '
    'Vercel lo actualiza en la web de forma automatica sin que tengas que hacer nada extra.'
))

story.append(h2('2.1 Crear el repositorio'))

story.append(body('Sigue estos pasos para crear tu repositorio en GitHub:'))

story.append(bullet('Ve a github.com e inicia sesion con tu cuenta'))
story.append(bullet('Haz clic en el boton <b>"New"</b> (nuevo repositorio) en la esquina superior derecha'))
story.append(bullet('Asigna un nombre a tu repositorio, por ejemplo: <b>mundial-2026-album</b>'))
story.append(bullet('Selecciona <b>"Public"</b> para que sea un repositorio publico'))
story.append(bullet('<b>NO</b> marques "Add a README file" ni "Add .gitignore"'))
story.append(bullet('Haz clic en <b>"Create repository"</b>'))

story.append(spacer(10))

story.append(h2('2.2 Subir el codigo'))

story.append(body(
    'Una vez creado el repositorio, abre una terminal o linea de comandos en tu computadora, '
    'navega hasta la carpeta donde tienes el proyecto y ejecuta los siguientes comandos uno por uno. '
    'Reemplaza "TU_USUARIO" con tu nombre de usuario de GitHub:'
))

story.append(spacer(6))

story.append(code('# Navega a la carpeta del proyecto'))
story.append(code('cd /ruta/a/tu/proyecto'))
story.append(spacer(4))
story.append(code('# Inicializa Git'))
story.append(code('git init'))
story.append(spacer(4))
story.append(code('# Agrega todos los archivos'))
story.append(code('git add .'))
story.append(spacer(4))
story.append(code('# Haz el primer commit'))
story.append(code('git commit -m "Primer commit: Album Panini Mundial 2026"'))
story.append(spacer(4))
story.append(code('# Conecta con tu repositorio de GitHub'))
story.append(code('git remote add origin https://github.com/TU_USUARIO/mundial-2026-album.git'))
story.append(spacer(4))
story.append(code('# Renombra la rama a main'))
story.append(code('git branch -M main'))
story.append(spacer(4))
story.append(code('# Sube el codigo'))
story.append(code('git push -u origin main'))

story.append(spacer(8))
story.append(note('Si Git te pide credenciales, asegurate de tener configurado un Personal Access Token en GitHub (Settings > Developer settings > Personal access tokens). Github ya no acepta contrasenas para push desde terminal.'))

story.append(spacer(18))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 3: PASO 2 - SUPABASE
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('3. Paso 2 - Crear base de datos en Supabase'))

story.append(body(
    'Supabase nos provee una base de datos PostgreSQL gratuita y persistente. A diferencia de SQLite '
    '(que es un archivo local que se puede perder), PostgreSQL es una base de datos profesional que '
    'se ejecuta en la nube. Esto significa que tus datos estaran seguros y disponibles siempre, sin '
    'importar que pase con el servidor de la aplicacion. Cada vez que alguien se registre o marque '
    'una figurita, la informacion se guarda de forma permanente en Supabase.'
))

story.append(h2('3.1 Crear el proyecto'))

story.append(bullet('Ve a supabase.com y crea una cuenta gratuita'))
story.append(bullet('Haz clic en <b>"New Project"</b>'))
story.append(bullet('Completa el formulario: nombre (ej: "mundial-2026-db"), region (elige la mas cercana a tu pais, por ejemplo "US East" o "South America"), contrasena segura'))
story.append(bullet('Haz clic en <b>"Create new project"</b> y espera unos minutos mientras se crea'))

story.append(spacer(10))

story.append(h2('3.2 Obtener las credenciales'))

story.append(body(
    'Una vez creado el proyecto, necesitas obtener la URL de conexion y la clave API. Estos datos '
    'se usan para que tu aplicacion pueda comunicarse con la base de datos de forma segura:'
))

story.append(bullet('En el panel de Supabase, ve a <b>Settings > API</b>'))
story.append(bullet('Copia la <b>Project URL</b> (se ve como: https://xxxxx.supabase.co)'))
story.append(bullet('Copia la <b>anon/public key</b> (una cadena larga de caracteres)'))
story.append(bullet('Guarda estos datos porque los necesitaras mas adelante'))

story.append(spacer(10))

story.append(h2('3.3 Crear la tabla de base de datos'))

story.append(body(
    'Ahora vamos a crear la estructura de la base de datos. Ve a <b>SQL Editor</b> en el panel '
    'de Supabase y ejecuta el siguiente SQL. Esto creara las tablas de usuarios y coleccion:'
))

story.append(spacer(6))
story.append(code(
    '-- Tabla de usuarios<br/>'
    'CREATE TABLE users (<br/>'
    '&nbsp;&nbsp;id SERIAL PRIMARY KEY,<br/>'
    '&nbsp;&nbsp;username TEXT UNIQUE NOT NULL,<br/>'
    '&nbsp;&nbsp;password_hash TEXT NOT NULL,<br/>'
    '&nbsp;&nbsp;display_name TEXT,<br/>'
    '&nbsp;&nbsp;token TEXT UNIQUE,<br/>'
    '&nbsp;&nbsp;created_at TIMESTAMP DEFAULT NOW()<br/>'
    ');<br/><br/>'
    '-- Tabla de coleccion (figuritas)<br/>'
    'CREATE TABLE collection (<br/>'
    '&nbsp;&nbsp;id SERIAL PRIMARY KEY,<br/>'
    '&nbsp;&nbsp;user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,<br/>'
    '&nbsp;&nbsp;sticker_number INTEGER NOT NULL,<br/>'
    '&nbsp;&nbsp;team TEXT NOT NULL,<br/>'
    '&nbsp;&nbsp;owned BOOLEAN DEFAULT false,<br/>'
    '&nbsp;&nbsp;duplicate_count INTEGER DEFAULT 0,<br/>'
    '&nbsp;&nbsp;UNIQUE(user_id, sticker_number)<br/>'
    ');'
))

story.append(spacer(8))
story.append(body(
    'Adicionalmente, debes activar Row Level Security (RLS) o desactivarlo para simplificar. '
    'Para esta app, puedes desactivar RLS en ambas tablas para que funcione sin complicaciones. '
    'Ve a <b>Authentication > Policies</b> en cada tabla y desactiva "Enable RLS". Para produccion, '
    'se recomienda configurar RLS apropiadamente, pero para empezar esto es suficiente.'
))

story.append(spacer(18))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 4: PASO 3 - MIGRAR CODIGO A POSTGRESQL
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('4. Paso 3 - Adaptar el codigo para PostgreSQL'))

story.append(body(
    'La app actual usa SQLite (better-sqlite3), que es un archivo de base de datos local. Para produccion '
    'necesitamos cambiarla a PostgreSQL usando la libreria "pg" de Node.js. A continuacion se detallan '
    'los archivos que debes modificar. Este es el paso mas tecnico, pero no te preocupes, son cambios '
    'sencillos y directos.'
))

story.append(h2('4.1 Instalar dependencia de PostgreSQL'))

story.append(body('En tu terminal, dentro de la carpeta del proyecto, ejecuta:'))

story.append(code('npm install pg'))

story.append(spacer(8))

story.append(h2('4.2 Crear archivo de conexion a base de datos'))

story.append(body(
    'Crea un archivo <b>src/lib/db.ts</b> (reemplaza el existente si lo hay) con el siguiente contenido. '
    'Este archivo usa variables de entorno que configuraremos en Vercel mas adelante:'
))

story.append(spacer(6))
story.append(code(
    "import { Pool } from 'pg';<br/><br/>"
    "const pool = new Pool({<br/>"
    "&nbsp;&nbsp;connectionString: process.env.DATABASE_URL,<br/>"
    "&nbsp;&nbsp;ssl: { rejectUnauthorized: false }<br/>"
    "});<br/><br/>"
    "export default pool;<br/><br/>"
    "export async function query(text: string, params?: any[]) {<br/>"
    "&nbsp;&nbsp;const client = await pool.connect();<br/>"
    "&nbsp;&nbsp;try {<br/>"
    "&nbsp;&nbsp;&nbsp;&nbsp;const result = await client.query(text, params);<br/>"
    "&nbsp;&nbsp;&nbsp;&nbsp;return result;<br/>"
    "&nbsp;&nbsp;} finally {<br/>"
    "&nbsp;&nbsp;&nbsp;&nbsp;client.release();<br/>"
    "&nbsp;&nbsp;}<br/>"
    "}"
))

story.append(spacer(8))

story.append(h2('4.3 Modificar las APIs'))

story.append(body(
    'Cada archivo de API necesita cambios menores para funcionar con PostgreSQL en lugar de SQLite. '
    'Los cambios principales son: reemplazar db.prepare().get() por query() con SQL params, '
    'reemplazar db.exec() por query() para sentencias SQL, y ajustar los retornos. '
    'La tabla siguiente resume los cambios clave por archivo:'
))

story.append(make_table(
    ['Archivo', 'Cambio principal'],
    [
        ['src/lib/auth.ts', 'Usar pool.query() en vez de db.prepare().get()'],
        ['src/api/auth/register/route.ts', 'Cambiar INSERT a syntax de PostgreSQL'],
        ['src/api/auth/login/route.ts', 'Usar pool.query() para buscar usuario'],
        ['src/api/stickers/route.ts', 'Usar pool.query() para consultas de stickers'],
        ['src/api/collection/route.ts', 'Usar pool.query() para actualizar coleccion'],
        ['src/api/stats/route.ts', 'Usar pool.query() para estadisticas'],
    ],
    [200, CONTENT_W - 200]
))

story.append(spacer(8))
story.append(body(
    'La buena noticia es que la logica de la aplicacion no cambia. Solo cambian las llamadas '
    'a la base de datos. Si necesitas ayuda con la migracion especifica de cada archivo, '
    'puedes pedirmela y te genero el codigo adaptado para cada endpoint.'
))

story.append(spacer(6))
story.append(note('Si prefieres no hacer estos cambios manualmente, preguntame y te puedo generar el codigo completo ya migrado a PostgreSQL en un solo paso.'))

story.append(spacer(18))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 5: PASO 4 - VERCEL
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('5. Paso 4 - Deploy en Vercel'))

story.append(body(
    'Vercel es la plataforma que alojara tu aplicacion web. Es la empresa que creo Next.js, asi que '
    'el deploy de aplicaciones Next.js es su especialidad. El proceso es extremadamente sencillo: '
    'conectas tu repositorio de GitHub y Vercel se encarga de compilar y publicar tu app automaticamente. '
    'Cada vez que subas un cambio a GitHub, Vercel lo detecta y actualiza la app sin que tengas que '
    'hacer nada adicional.'
))

story.append(h2('5.1 Conectar con GitHub'))

story.append(bullet('Ve a vercel.com e inicia sesion (puedes usar tu cuenta de GitHub)'))
story.append(bullet('Haz clic en <b>"Add New Project"</b>'))
story.append(bullet('Selecciona <b>"Import Git Repository"</b>'))
story.append(bullet('Busca y selecciona tu repositorio <b>mundial-2026-album</b>'))
story.append(bullet('Vercel detectara automaticamente que es un proyecto Next.js'))

story.append(spacer(10))

story.append(h2('5.2 Configurar variables de entorno'))

story.append(body(
    'Antes de hacer el deploy, necesitas configurar las variables de entorno para que la app sepa '
    'como conectarse a Supabase. En la seccion de configuracion del proyecto en Vercel, '
    'haz clic en <b>"Environment Variables"</b> y agrega las siguientes variables:'
))

story.append(make_table(
    ['Variable', 'Valor', 'Descripcion'],
    [
        ['DATABASE_URL', 'postgresql://postgres:[clave]@db.[proyecto].supabase.co:5432/postgres', 'URL de conexion a PostgreSQL'],
        ['NEXT_PUBLIC_APP_URL', 'https://tu-app.vercel.app', 'URL publica de tu app'],
    ],
    [120, 200, CONTENT_W - 320]
))

story.append(spacer(8))

story.append(body(
    'Para obtener la URL completa de conexion a Supabase: ve a <b>Settings > Database</b> en Supabase, '
    'alli encontraras la cadena de conexion (Connection string). Copiala completa y pegala como valor '
    'de DATABASE_URL en Vercel. Reemplaza [YOUR-PASSWORD] con la contrasena que elegiste al crear el proyecto.'
))

story.append(spacer(10))

story.append(h2('5.3 Hacer el deploy'))

story.append(body('Una vez configurado todo, solo tienes que:'))

story.append(bullet('Haz clic en <b>"Deploy"</b>'))
story.append(bullet('Vercel empezara a compilar tu proyecto automaticamente'))
story.append(bullet('El proceso tarda entre 1 y 3 minutos'))
story.append(bullet('Cuando termine, veras un enlace verde: <b>tu-app.vercel.app</b>'))
story.append(bullet('Ese enlace es tu app publicada y disponible para todo el mundo'))

story.append(spacer(8))
story.append(note('Si el deploy falla, revisa los logs de compilacion en Vercel. El error mas comun es la URL de la base de datos mal configurada o la tabla de PostgreSQL no creada.'))

story.append(spacer(18))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 6: PASO 5 - DOMINIO PERSONALIZADO
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('6. Paso 5 (Opcional) - Dominio personalizado'))

story.append(body(
    'Si quieres que tu app tenga un nombre mas profesional en lugar de "tu-app.vercel.app", '
    'puedes conectar un dominio personalizado. Por ejemplo: "mundial2026.tudominio.com". '
    'Vercel permite agregar dominios personalizados de forma gratuita en su plan Hobby. '
    'Los dominios .com, .net o .org tienen un costo anual de aproximadamente 10-15 USD, '
    'pero existen opciones gratuitas como Freenom (dominios .tk, .ml, .ga) o puedes usar '
    'subdominios de un dominio que ya poseas.'
))

story.append(body(
    'Para configurar un dominio personalizado en Vercel, ve a tu proyecto > Settings > Domains, '
    'agrega tu dominio y sigue las instrucciones para configurar los registros DNS. '
    'Vercel te proporcionara los valores exactos para los registros A y CNAME que debes '
    'agregar en la configuracion de DNS de tu proveedor de dominio. El proceso de propagacion '
    'puede tomar entre 5 minutos y 48 horas dependiendo del proveedor.'
))

story.append(spacer(18))

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 7: RESUMEN
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
story.append(h1('7. Resumen del flujo completo'))

story.append(body(
    'A continuacion se presenta un resumen visual de todo el flujo que acabamos de describir. '
    'Cada paso depende del anterior, por lo que es importante seguirlos en orden. '
    'El proceso completo, una vez que tienes las cuentas creadas, deberia tomar entre 30 y 60 minutos.'
))

story.append(make_table(
    ['Paso', 'Accion', 'Tiempo estimado', 'Dificultad'],
    [
        ['1', 'Subir codigo a GitHub', '10 minutos', 'Facil'],
        ['2', 'Crear proyecto en Supabase', '5 minutos', 'Facil'],
        ['3', 'Crear tablas en Supabase', '5 minutos', 'Facil'],
        ['4', 'Migrar codigo a PostgreSQL', '30-45 minutos', 'Media'],
        ['5', 'Configurar Vercel + deploy', '10 minutos', 'Facil'],
        ['6', 'Dominio personalizado (opcional)', '15 minutos', 'Facil'],
    ],
    [50, 200, 110, CONTENT_W - 360]
))

story.append(spacer(18))

story.append(h2('7.1 Mantenimiento futuro'))

story.append(body(
    'Una vez que la app esta deployada, el mantenimiento es minimo. Vercel se encarga de mantenerla '
    'online las 24 horas. Los unicos escenarios donde necesitaras intervenir son: si quieres agregar '
    'una nueva funcion (solo subes el cambio a GitHub y Vercel lo actualiza automaticamente), si se te '
    'acaba el espacio gratuito en Supabase (500 MB es bastante para miles de usuarios), o si quieres '
    'actualizar las dependencias del proyecto. En todos los casos, el proceso es sencillo: cambias el '
    'codigo localmente, haces git push, y Vercel hace el resto.'
))

story.append(spacer(8))

story.append(h2('7.2 Limitaciones del plan gratuito'))

story.append(body(
    'Es importante conocer las limitaciones del plan gratuito para evitar sorpresas. La siguiente tabla '
    'resume los limites mas relevantes de cada servicio:'
))

story.append(make_table(
    ['Servicio', 'Limite gratuito', 'Impacto real'],
    [
        ['Vercel', '100 GB de ancho de banda/mes', 'Suficiente para miles de usuarios'],
        ['Vercel', 'Sin timeout en funciones serverless (plan Hobby)', 'Las APIs funcionan sin interrupcion'],
        ['Supabase', '500 MB de almacenamiento', 'Suficiente para decenas de miles de usuarios'],
        ['Supabase', '50,000 filas', 'Mas que suficiente para la coleccion de stickers'],
        ['GitHub', 'Ilimitado (repositorio publico)', 'Sin restricciones'],
    ],
    [90, 200, CONTENT_W - 290]
))

story.append(spacer(18))
story.append(hr())
story.append(spacer(8))

# Credit
credit_style = ParagraphStyle(
    name='Credit', fontName='LiberationSans', fontSize=10, leading=14,
    textColor=TEXT_MUTED, alignment=TA_CENTER
)
story.append(Paragraph('<b>Mundial 2026 - Mi Album Panini</b>', credit_style))
story.append(Paragraph('Guia de Deploy - by <b>Oliver R</b> with <b>GLM</b>', credit_style))


# ━━ Build ━━
doc.build(story)
print(f'PDF generado exitosamente: {OUTPUT_PATH}')
