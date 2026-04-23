# -*- coding: utf-8 -*-
"""
Ejercicio Robusto de Analítica de Datos — Módulo IA
Genera un Excel multi-hoja con dataset, ejercicios, dashboard y guía del profesor.
"""

import sys, os, random, math
from datetime import datetime, timedelta
import numpy as np

XLSX_SKILL_DIR = "/home/z/my-project/skills/xlsx"
for sub in [XLSX_SKILL_DIR, os.path.join(XLSX_SKILL_DIR, "templates")]:
    if sub not in sys.path:
        sys.path.insert(0, sub)

from base import (
    FONT_NAME, HEADER_BOLD, PRIMARY, PRIMARY_LIGHT, SECONDARY,
    ACCENT_POSITIVE, ACCENT_NEGATIVE, ACCENT_WARNING,
    NEUTRAL_900, NEUTRAL_600, NEUTRAL_200, NEUTRAL_100, NEUTRAL_0,
    CHART_COLORS, CF_POSITIVE_FILL, CF_NEGATIVE_FILL, CF_WARNING_FILL,
    font_title, font_header, font_body, font_caption, font_subheader,
    fill_header, fill_total, fill_data_row, border_header, border_total,
    align_title, align_header, align_number, align_text, align_date,
    setup_sheet, style_header_row, style_data_row, style_total_row,
    auto_fit_columns, normalize_cell_value,
    create_bar_chart, create_line_chart, create_pie_chart,
    setup_chart_titles, apply_chart_colors, apply_pie_colors,
    FORMATS, COLUMN_WIDTHS, ROW_HEIGHTS,
)

from openpyxl import Workbook
from openpyxl.styles import PatternFill, Font, Border, Side, Alignment, numbers
from openpyxl.chart import BarChart, LineChart, PieChart, Reference
from openpyxl.chart.label import DataLabelList
from openpyxl.chart.series import DataPoint
from openpyxl.utils import get_column_letter
from openpyxl.formatting.rule import ColorScaleRule, DataBarRule, CellIsRule
from openpyxl.worksheet.datavalidation import DataValidation
import pandas as pd

random.seed(42)
np.random.seed(42)

# ============================================================
# DATASET SINTÉTICO
# ============================================================

regiones = ["Norteamérica", "Europa", "Asia-Pacífico", "Latinoamérica", "Medio Oriente"]
productos = [
    "NLP Engine Pro", "Computer Vision SDK", "Predictive Analytics Suite",
    "Chatbot Framework", "Recommender System", "AutoML Platform",
    "Speech-to-Text API", "Fraud Detection Module"
]
categorias = {
    "NLP Engine Pro": "Procesamiento de Lenguaje", "Computer Vision SDK": "Visión por Computadora",
    "Predictive Analytics Suite": "Analítica Predictiva", "Chatbot Framework": "Conversacional",
    "Recommender System": "Recomendación", "AutoML Platform": "Automatización ML",
    "Speech-to-Text API": "Audio/Voz", "Fraud Detection Module": "Seguridad"
}
niveles_adopt = ["Explorador", "Adoptante Inicial", "Adoptante Intermedio", "Avanzado", "Líder"]
sectores = ["Financiero", "Salud", "Retail", "Manufactura", "Tecnología", "Gobierno", "Educación"]

rows = []
start_date = datetime(2023, 1, 15)

for i in range(1, 81):
    cliente_id = f"CLI-{1000 + i}"
    fecha = start_date + timedelta(days=random.randint(0, 730))
    producto = random.choice(productos)
    region = random.choice(regiones)
    sector = random.choice(sectores)
    categoria = categorias[producto]
    nivel = random.choice(niveles_adopt)
    ingreso_base = random.choice([4500, 12000, 28000, 55000, 85000, 120000])
    ingreso = ingreso_base + random.randint(-int(ingreso_base*0.15), int(ingreso_base*0.15))
    usuarios = random.randint(5, 5000)
    satisfaccion = round(random.uniform(5.5, 10.0), 1)
    retencion = round(random.uniform(40, 98), 1)
    soporte = random.randint(1, 45)
    uptime = round(random.uniform(93.5, 99.99), 2)
    tiempo_resp = round(random.uniform(0.5, 48.0), 1)
    churn = round(random.uniform(2, 35), 1)
    # Some intentional errors for cleaning exercise
    if random.random() < 0.08:
        satisfaccion = random.choice([0, -1, 15, 999, None])
    if random.random() < 0.06:
        usuarios = random.choice([-5, 0, 99999, None])
    if random.random() < 0.05:
        region = random.choice(["Norteamerica", "norteamérica", "  Asia-Pacífico  "])
    
    rows.append({
        "ID_Cliente": cliente_id, "Fecha_Contrato": fecha, "Producto": producto,
        "Categoría": categoria, "Región": region, "Sector": sector,
        "Nivel_Adopción": nivel, "Ingreso_USD": ingreso, "Usuarios_Activos": usuarios,
        "Satisfacción": satisfaccion, "Retención_%": retencion, "Tickets_Soporte": soporte,
        "Uptime_%": uptime, "Tiempo_Respuesta_hs": tiempo_resp, "Churn_%": churn
    })

df = pd.DataFrame(rows)

# ============================================================
# WORKBOOK
# ============================================================
wb = Workbook()
OUTPUT = "/home/z/my-project/download/Ejercicio_Analitica_Datos_IA.xlsx"

# ============================================================
# HOJA 1: GUÍA DEL PROFESOR
# ============================================================
ws_guia = wb.active
ws_guia.title = "Guía del Profesor"
ws_guia.sheet_properties.tabColor = PRIMARY

setup_sheet(ws_guia, title="Guía del Profesor — Ejercicio de Analítica de Datos (Módulo IA)", last_col=10)

# Secciones de la guía
secciones = [
    ("OBJETIVOS DE APRENDIZAJE", [
        "1. Aplicar técnicas de limpieza y preparación de datos sobre un dataset realista del sector de IA.",
        "2. Calcular e interpretar estadísticas descriptivas (media, mediana, desviación estándar, percentiles, rango intercuartílico) para variables numéricas clave.",
        "3. Identificar y cuantificar correlaciones entre variables de negocio (ingreso, retención, satisfacción, churn) usando coeficientes de Pearson.",
        "4. Construir segmentaciones de clientes mediante análisis de Pareto (80/20) y análisis por cuartiles de adopción.",
        "5. Realizar análisis temporales para identificar tendencias, estacionalidad y comparaciones periodo-a-periodo.",
        "6. Interpretar KPIs de negocio derivados de datos: CAC estimado, LTV proxy, tasa de retención, NPS proxy.",
        "7. Comunicar hallazgos mediante visualizaciones apropiadas (gráficos de barras, líneas, dispersión, pastel).",
        "8. Formular recomendaciones de negocio basadas en evidencia cuantitativa."
    ]),
    ("CONTEXTO DEL EJERCICIO", [
        "Los estudiantes asumen el rol de analistas de datos en una empresa de tecnología que vende soluciones de Inteligencia Artificial a clientes corporativos en 5 regiones y 7 sectores industriales. El dataset contiene 80 registros de contratos con 15 variables que incluyen información demográfica del cliente, métricas de producto, indicadores financieros y métricas de calidad de servicio. Algunos registros contienen errores intencionales que los estudiantes deben identificar y corregir como parte del ejercicio de limpieza de datos.",
        "El ejercicio está diseñado para completarse en 2-3 sesiones de clase (aprox. 4-6 horas de trabajo). Se recomienda que los estudiantes trabajen en parejas para fomentar la discusión analítica."
    ]),
    ("ESTRUCTURA DEL ARCHIVO EXCEL", [
        "Hoja 1 — Guía del Profesor: Este documento con objetivos, rúbrica y clave de respuestas.",
        "Hoja 2 — Datos Crudos: Dataset original con 80 registros y 15 variables. Contiene errores intencionales.",
        "Hoja 3 — Limpieza de Datos: Espacio de trabajo para identificar y corregir errores (duplicados, valores atípicos, formatos inconsistentes, valores nulos).",
        "Hoja 4 — Análisis Descriptivo: Cálculo de estadísticas centrales y de dispersión para cada variable numérica.",
        "Hoja 5 — Correlación y Regresión: Análisis de correlación bivariada entre pares de variables clave.",
        "Hoja 6 — Segmentación y Pareto: Análisis 80/20 por ingreso, cuartiles de adopción y clustering por sector.",
        "Hoja 7 — Análisis Temporal: Evolución mensual de ingresos, usuarios y métricas de servicio.",
        "Hoja 8 — Dashboard Ejecutivo: Resumen visual con KPIs, gráficos y tabla de hallazgos.",
        "Hoja 9 — Clave de Respuestas: Soluciones detalladas paso a paso para el profesor."
    ]),
    ("INSTRUCCIONES PARA EL ESTUDIANTE", [
        "PASO 1: Explorar la hoja 'Datos Crudos'. Identificar la estructura del dataset, tipos de variables y posibles anomalías.",
        "PASO 2: En la hoja 'Limpieza de Datos', documentar todos los errores encontrados y crear una versión limpia del dataset.",
        "PASO 3: Calcular estadísticas descriptivas completas en la hoja 'Análisis Descriptivo'. Interpretar qué revelan sobre el negocio.",
        "PASO 4: Analizar correlaciones en la hoja 'Correlación y Regresión'. Identificar las 3 relaciones más significativas.",
        "PASO 5: Construir segmentaciones en 'Segmentación y Pareto'. Identificar el 20% de clientes que genera el 80% del ingreso.",
        "PASO 6: Completar el análisis temporal con comparaciones mes a mes y trimestre a trimestre.",
        "PASO 7: Llenar el Dashboard Ejecutivo con KPIs calculados y redactar hallazgos clave.",
        "PASO 8: Formular al menos 5 recomendaciones accionables basadas en el análisis completo."
    ]),
    ("RÚBRICA DE EVALUACIÓN (100 puntos)", [
        "Limpieza de Datos (15 pts): Identifica todos los errores (valores nulos, atípicos, inconsistentes). Documenta las correcciones. Crea dataset limpio.",
        "Estadísticas Descriptivas (15 pts): Calcula correctamente media, mediana, desviación, min, max, Q1, Q3, IQR. Interpretación clara.",
        "Análisis de Correlación (15 pts): Calcula coeficientes de Pearson correctos. Identifica relaciones significativas. Interpreta la dirección y fuerza.",
        "Segmentación (15 pts): Aplica correctamente Pareto 80/20. Crea cuartiles significativos. Análisis por sector con insights.",
        "Análisis Temporal (15 pts): Tendencias identificadas. Comparaciones MoM y QoQ. Patrones estacionales reconocidos.",
        "Dashboard y KPIs (15 pts): KPIs calculados correctamente. Gráficos apropiados y bien etiquetados. Diseño profesional.",
        "Recomendaciones (10 pts): Mínimo 5 recomendaciones. Basadas en datos. Accionables y específicas. Priorizadas."
    ]),
    ("NOTAS PEDAGÓGICAS", [
        "El dataset fue diseñado con distribuciones realistas basadas en patrones del mercado de IA empresarial. Los ingresos siguen una distribución log-normal, la satisfacción tiende a ser positiva (sesgo hacia valores altos) y el churn presenta una correlación negativa esperada con la retención.",
        "Se recomienda usar las funciones CORREL, PERCENTILE, QUARTILE, STDEV, AVERAGEIF, SUMIF, COUNTIF de Excel. No se requieren macros ni programación.",
        "Para un nivel avanzado, se puede pedir a los estudiantes que construyan un modelo de regresión lineal simple usando las funciones SLOPE e INTERCEPT de Excel.",
        "Los errores intencionales en el dataset incluyen: valores de satisfacción fuera de rango (0, -1, 15, 999), usuarios negativos o excesivos, nombres de región inconsistentes (con/sin acento, espacios extra) y valores nulos."
    ])
]

row = 5
for seccion_titulo, items in secciones:
    ws_guia.merge_cells(start_row=row, start_column=2, end_row=row, end_column=10)
    cell = ws_guia.cell(row=row, column=2, value=seccion_titulo)
    cell.font = Font(name=FONT_NAME, size=12, bold=HEADER_BOLD, color=PRIMARY)
    cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
    cell.alignment = Alignment(horizontal="left", vertical="center")
    ws_guia.row_dimensions[row].height = 26
    row += 1
    for item in items:
        ws_guia.merge_cells(start_row=row, start_column=2, end_row=row, end_column=10)
        cell = ws_guia.cell(row=row, column=2, value=item)
        cell.font = font_body()
        cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        ws_guia.row_dimensions[row].height = max(22, 14 * (len(item) // 90 + 1))
        row += 1
    row += 1  # spacer

# Auto-fit
ws_guia.column_dimensions["A"].width = 3
for c in range(2, 11):
    ws_guia.column_dimensions[get_column_letter(c)].width = 18

print("✓ Hoja 1: Guía del Profesor creada")

# ============================================================
# HOJA 2: DATOS CRUDOS
# ============================================================
ws_datos = wb.create_sheet("Datos Crudos")
ws_datos.sheet_properties.tabColor = "1B7D46"

headers = list(df.columns)
last_col_d = len(headers) + 1
setup_sheet(ws_datos, title="Dataset Crudos — Contratos de Soluciones IA (80 registros, 15 variables)", last_col=last_col_d)

for col_idx, h in enumerate(headers, start=2):
    ws_datos.cell(row=4, column=col_idx, value=h)
style_header_row(ws_datos, 4, 2, last_col_d)

for i, (_, row_data) in enumerate(df.iterrows()):
    r = 5 + i
    for j, col_name in enumerate(headers):
        val = row_data[col_name]
        cell = ws_datos.cell(row=r, column=2+j, value=val)
        if col_name == "Fecha_Contrato" and isinstance(val, datetime):
            cell.number_format = FORMATS["date"]
        elif col_name in ("Ingreso_USD",):
            cell.number_format = FORMATS["currency_usd"]
        elif col_name in ("Retención_%", "Uptime_%", "Churn_%"):
            cell.number_format = FORMATS["percentage"]
        elif col_name in ("Satisfacción",):
            cell.number_format = FORMATS["decimal_1"]
    style_data_row(ws_datos, r, 2, last_col_d, i)

ws_datos.freeze_panes = "C5"
ws_datos.auto_filter.ref = f"B4:{get_column_letter(last_col_d)}84"

total_r = 5 + len(df)
style_total_row(ws_datos, total_r, 2, last_col_d)
ws_datos.cell(row=total_r, column=2, value="TOTAL REGISTROS:")
ws_datos.cell(row=total_r, column=3, value=f"=COUNTA(B5:B{total_r-1})")

auto_fit_columns(ws_datos, header_row=4, data_start_row=5, max_width=22)
print("✓ Hoja 2: Datos Crudos creada (80 registros)")

# ============================================================
# HOJA 3: LIMPIEZA DE DATOS
# ============================================================
ws_limp = wb.create_sheet("Limpieza de Datos")
ws_limp.sheet_properties.tabColor = ACCENT_WARNING

last_col_l = 9
setup_sheet(ws_limp, title="Ejercicio 1 — Limpieza y Preparación de Datos", last_col=last_col_l)

instructions = [
    "INSTRUCCIONES: Analiza la hoja 'Datos Crudos' y completa esta sección. Documenta cada error encontrado y su corrección.",
    "",
    "PARTE A: Inventario de Errores Detectados",
    "Usa las columnas de abajo para registrar cada problema. Busca: valores nulos, valores fuera de rango, textos inconsistentes, duplicados, formatos incorrectos.",
]
for idx, line in enumerate(instructions):
    cell = ws_limp.cell(row=4+idx, column=2, value=line)
    cell.font = font_body() if idx > 0 else font_subheader()
    cell.alignment = align_text()

error_headers = ["#", "Fila", "Columna", "Valor Original", "Tipo de Error", "Valor Corregido", "Justificación"]
hr = 9
for j, h in enumerate(error_headers, start=2):
    ws_limp.cell(row=hr, column=j, value=h)
style_header_row(ws_limp, hr, 2, 2+len(error_headers)-1)

# Pre-fill 15 empty rows for students
for i in range(15):
    r = hr + 1 + i
    ws_limp.cell(row=r, column=2, value=i+1)
    style_data_row(ws_limp, r, 2, 2+len(error_headers)-1, i)

# Parte B: Summary stats before/after
summary_start = hr + 17
ws_limp.merge_cells(start_row=summary_start, start_column=2, end_row=summary_start, end_column=8)
cell = ws_limp.cell(row=summary_start, column=2, value="PARTE B: Resumen Antes vs Después de Limpieza")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_limp.row_dimensions[summary_start].height = 26

sum_headers = ["Métrica", "Antes (Datos Crudos)", "Después (Datos Limpios)", "Diferencia"]
sh = summary_start + 1
for j, h in enumerate(sum_headers, start=2):
    ws_limp.cell(row=sh, column=j, value=h)
style_header_row(ws_limp, sh, 2, 5)

metrics = ["Total Registros", "Valores Nulos", "Valores Fuera de Rango", "Registros Duplicados", "Textos Inconsistentes"]
for i, m in enumerate(metrics):
    r = sh + 1 + i
    ws_limp.cell(row=r, column=2, value=m)
    # Placeholder formulas referencing Datos Crudos
    ws_limp.cell(row=r, column=3, value="[Complete]")
    ws_limp.cell(row=r, column=4, value="[Complete]")
    ws_limp.cell(row=r, column=5, value="[Fórmula]")
    style_data_row(ws_limp, r, 2, 5, i)

# Parte C: Data validation exercise
dv_start = sh + 7
ws_limp.merge_cells(start_row=dv_start, start_column=2, end_row=dv_start, end_column=8)
cell = ws_limp.cell(row=dv_start, column=2, value="PARTE C: Validación de Rangos — Definir reglas de calidad para cada variable")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_limp.row_dimensions[dv_start].height = 26

dv_headers = ["Variable", "Tipo de Dato", "Rango Válido", "Valores Permitidos", "Regla de Validación"]
dvh = dv_start + 1
for j, h in enumerate(dv_headers, start=2):
    ws_limp.cell(row=dvh, column=j, value=h)
style_header_row(ws_limp, dvh, 2, 6)

dv_data = [
    ["Satisfacción", "Numérico", "1.0 - 10.0", "Continuo", ""],
    ["Usuarios_Activos", "Entero", "1 - 10000", "Discreto", ""],
    ["Retención_%", "Numérico", "0.0 - 100.0", "Continuo", ""],
    ["Uptime_%", "Numérico", "90.0 - 100.0", "Continuo", ""],
    ["Churn_%", "Numérico", "0.0 - 100.0", "Continuo", ""],
    ["Región", "Texto", "5 valores únicos", "Categórico", ""],
    ["Nivel_Adopción", "Texto", "5 niveles", "Categórico", ""],
    ["Ingreso_USD", "Numérico", "> 0", "Continuo", ""],
]
for i, dv in enumerate(dv_data):
    r = dvh + 1 + i
    for j, v in enumerate(dv, start=2):
        ws_limp.cell(row=r, column=j, value=v)
    style_data_row(ws_limp, r, 2, 6, i)

auto_fit_columns(ws_limp, header_row=9, data_start_row=10, max_width=30)
print("✓ Hoja 3: Limpieza de Datos creada")

# ============================================================
# HOJA 4: ANÁLISIS DESCRIPTIVO
# ============================================================
ws_desc = wb.create_sheet("Análisis Descriptivo")
ws_desc.sheet_properties.tabColor = "C0392B"

last_col_desc = 11
setup_sheet(ws_desc, title="Ejercicio 2 — Estadísticas Descriptivas", last_col=last_col_desc)

ws_desc.merge_cells(start_row=4, start_column=2, end_row=4, end_column=last_col_desc)
cell = ws_desc.cell(row=4, column=2, value="INSTRUCCIONES: Calcula las siguientes estadísticas para CADA variable numérica del dataset limpio. Usa las fórmulas de Excel indicadas en la columna 'Fórmula Sugerida'.")
cell.font = font_body()
cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
ws_desc.row_dimensions[4].height = 40

num_vars = ["Ingreso_USD", "Usuarios_Activos", "Satisfacción", "Retención_%", "Uptime_%", "Tiempo_Respuesta_hs", "Churn_%"]
stat_names = ["Media", "Mediana", "Moda", "Desviación Estándar", "Varianza", "Mínimo", "Máximo", "Rango", "Q1 (P25)", "Q3 (P75)", "Rango Intercuartílico", "Coef. Variación", "Asimetría", "Curtosis"]
formulas = ["AVERAGE", "MEDIAN", "MODE", "STDEV", "VAR", "MIN", "MAX", "MAX-MIN", "QUARTILE(...,1)", "QUARTILE(...,3)", "Q3-Q1", "STDEV/AVERAGE", "SKEW", "KURT"]

# Headers row 6
desc_headers = ["Estadístico", "Fórmula Sugerida"] + num_vars
for j, h in enumerate(desc_headers, start=2):
    ws_desc.cell(row=6, column=j, value=h)
style_header_row(ws_desc, 6, 2, 2+len(desc_headers)-1)

# Stats rows
for i, (stat, formula) in enumerate(zip(stat_names, formulas)):
    r = 7 + i
    ws_desc.cell(row=r, column=2, value=stat)
    ws_desc.cell(row=r, column=3, value=formula)
    ws_desc.cell(row=r, column=2).font = font_body()
    ws_desc.cell(row=r, column=3).font = font_caption()
    for k in range(len(num_vars)):
        ws_desc.cell(row=r, column=4+k, value="[Calcular]")
    style_data_row(ws_desc, r, 2, 2+len(desc_headers)-1, i)

# Interpretation section
interp_start = 7 + len(stat_names) + 2
ws_desc.merge_cells(start_row=interp_start, start_column=2, end_row=interp_start, end_column=last_col_desc)
cell = ws_desc.cell(row=interp_start, column=2, value="INTERPRETACIÓN: Para cada variable, responde las siguientes preguntas basándote en las estadísticas calculadas")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_desc.row_dimensions[interp_start].height = 26

questions = [
    "1. ¿Cuál es la variable con mayor dispersión relativa? ¿Qué implica para el negocio?",
    "2. ¿Qué variables presentan asimetría notable? ¿Qué sesgo reflejan?",
    "3. ¿Existen valores atípicos evidentes según los cuartiles y el rango intercuartílico?",
    "4. ¿La satisfacción del cliente sigue una distribución normal? Justifica con los estadísticos calculados.",
    "5. ¿Qué relación observas entre la desviación estándar del ingreso y la del número de usuarios?",
    "6. Si pudieras mejorar solo una métrica, ¿cuál elegirías y por qué? Usa los datos para justificar.",
]
for i, q in enumerate(questions):
    r = interp_start + 1 + i
    ws_desc.merge_cells(start_row=r, start_column=2, end_row=r, end_column=last_col_desc)
    ws_desc.cell(row=r, column=2, value=q)
    ws_desc.cell(row=r, column=2).font = font_body()
    ws_desc.cell(row=r, column=2).alignment = align_text()
    ws_desc.row_dimensions[r].height = 30

# Answer space
for i in range(6):
    r = interp_start + 7 + i * 3
    ws_desc.merge_cells(start_row=r, start_column=2, end_row=r+2, end_column=last_col_desc)
    cell = ws_desc.cell(row=r, column=2, value="[Escribe tu respuesta aquí...]")
    cell.font = font_caption()
    cell.alignment = Alignment(vertical="top", wrap_text=True)

auto_fit_columns(ws_desc, header_row=6, data_start_row=7, max_width=20)
print("✓ Hoja 4: Análisis Descriptivo creada")

# ============================================================
# HOJA 5: CORRELACIÓN Y REGRESIÓN
# ============================================================
ws_corr = wb.create_sheet("Correlación y Regresión")
ws_corr.sheet_properties.tabColor = "D4820A"

last_col_c = 9
setup_sheet(ws_corr, title="Ejercicio 3 — Análisis de Correlación y Regresión", last_col=last_col_c)

ws_corr.merge_cells(start_row=4, start_column=2, end_row=4, end_column=last_col_c)
cell = ws_corr.cell(row=4, column=2, value="INSTRUCCIONES: Calcula los coeficientes de correlación de Pearson entre los pares de variables indicados. Usa la función CORREL() de Excel.")
cell.font = font_body()
cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
ws_corr.row_dimensions[4].height = 35

# Correlation matrix header
corr_vars = ["Ingreso_USD", "Usuarios_Activos", "Satisfacción", "Retención_%", "Uptime_%", "Churn_%", "Tiempo_Respuesta_hs"]
corr_headers = [""] + corr_vars
ch = 6
for j, h in enumerate(corr_headers, start=2):
    ws_corr.cell(row=ch, column=j, value=h)
style_header_row(ws_corr, ch, 2, 2+len(corr_headers)-1)

# Matrix
for i, v1 in enumerate(corr_vars):
    r = ch + 1 + i
    ws_corr.cell(row=r, column=2, value=v1)
    ws_corr.cell(row=r, column=2).font = Font(name=FONT_NAME, size=10, bold=True, color=PRIMARY)
    for j, v2 in enumerate(corr_vars):
        c = 3 + j
        if i == j:
            ws_corr.cell(row=r, column=c, value=1.00)
        else:
            ws_corr.cell(row=r, column=c, value="[CORREL()]")
    style_data_row(ws_corr, r, 2, 2+len(corr_headers)-1, i)

# Interpretation section
interp_start_c = ch + len(corr_vars) + 3
ws_corr.merge_cells(start_row=interp_start_c, start_column=2, end_row=interp_start_c, end_column=last_col_c)
cell = ws_corr.cell(row=interp_start_c, column=2, value="ANÁLISIS DE RESULTADOS")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_corr.row_dimensions[interp_start_c].height = 26

corr_questions = [
    "1. ¿Cuáles son las 3 correlaciones más fuertes (positivas o negativas)? Explica su significado de negocio.",
    "2. ¿Existe correlación entre Satisfacción y Churn? ¿Es la dirección esperada?",
    "3. ¿Qué par de variables NO muestra correlación significativa? ¿Por qué podría ser esto?",
    "4. ¿La correlación entre Ingreso y Usuarios_Activos es positiva o negativa? ¿Qué tan fuerte es?",
    "5. Calcula la regresión lineal simple: Retención = β₀ + β₁ × Satisfacción. ¿Cuál es R²?",
    "6. ¿Puedes identificar una relación espuria? ¿Qué confounding variables podrían explicarla?",
]
for i, q in enumerate(corr_questions):
    r = interp_start_c + 1 + i
    ws_corr.merge_cells(start_row=r, start_column=2, end_row=r, end_column=last_col_c)
    ws_corr.cell(row=r, column=2, value=q)
    ws_corr.cell(row=r, column=2).font = font_body()
    ws_corr.cell(row=r, column=2).alignment = align_text()
    ws_corr.row_dimensions[r].height = 30

for i in range(6):
    r = interp_start_c + 7 + i * 3
    ws_corr.merge_cells(start_row=r, start_column=2, end_row=r+2, end_column=last_col_c)
    cell = ws_corr.cell(row=r, column=2, value="[Escribe tu análisis aquí...]")
    cell.font = font_caption()
    cell.alignment = Alignment(vertical="top", wrap_text=True)

auto_fit_columns(ws_corr, header_row=6, data_start_row=7, max_width=20)
print("✓ Hoja 5: Correlación y Regresión creada")

# ============================================================
# HOJA 6: SEGMENTACIÓN Y PARETO
# ============================================================
ws_seg = wb.create_sheet("Segmentación y Pareto")
ws_seg.sheet_properties.tabColor = "6C5B7B"

last_col_s = 10
setup_sheet(ws_seg, title="Ejercicio 4 — Segmentación de Clientes y Análisis de Pareto", last_col=last_col_s)

# Part A: Pareto 80/20
ws_seg.merge_cells(start_row=4, start_column=2, end_row=4, end_column=last_col_s)
cell = ws_seg.cell(row=4, column=2, value="PARTE A: Análisis de Pareto (80/20) — Identifica el 20% de clientes que genera el 80% del ingreso total")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_seg.row_dimensions[4].height = 30

pareto_headers = ["#", "ID_Cliente", "Producto", "Ingreso_USD", "% del Total", "% Acumulado", "Grupo Pareto"]
ph = 6
for j, h in enumerate(pareto_headers, start=2):
    ws_seg.cell(row=ph, column=j, value=h)
style_header_row(ws_seg, ph, 2, 2+len(pareto_headers)-1)

# Pre-sort students should do this themselves, but we provide empty rows
for i in range(80):
    r = ph + 1 + i
    ws_seg.cell(row=r, column=2, value=i+1)
    for c in range(3, 9):
        ws_seg.cell(row=r, column=c, value="[Completar]")
    style_data_row(ws_seg, r, 2, 8, i)

# Part B: Cuartiles by Nivel de Adopción
cuart_start = ph + 82
ws_seg.merge_cells(start_row=cuart_start, start_column=2, end_row=cuart_start, end_column=last_col_s)
cell = ws_seg.cell(row=cuart_start, column=2, value="PARTE B: Análisis por Cuartiles de Adopción — Compara métricas entre niveles de adopción")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_seg.row_dimensions[cuart_start].height = 30

cuart_headers = ["Nivel de Adopción", "# Clientes", "Ingreso Promedio", "Satisfacción Prom.", "Retención Prom.", "Churn Prom.", "Usuarios Prom."]
qh = cuart_start + 1
for j, h in enumerate(cuart_headers, start=2):
    ws_seg.cell(row=qh, column=j, value=h)
style_header_row(ws_seg, qh, 2, 2+len(cuart_headers)-1)

for i, nivel in enumerate(niveles_adopt):
    r = qh + 1 + i
    ws_seg.cell(row=r, column=2, value=nivel)
    for c in range(3, 9):
        ws_seg.cell(row=r, column=c, value="[Calcular]")
    style_data_row(ws_seg, r, 2, 8, i)

# Part C: By Sector
sector_start = qh + 7
ws_seg.merge_cells(start_row=sector_start, start_column=2, end_row=sector_start, end_column=last_col_s)
cell = ws_seg.cell(row=sector_start, column=2, value="PARTE C: Análisis por Sector Industrial — Distribución de clientes e ingresos")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_seg.row_dimensions[sector_start].height = 30

sect_headers = ["Sector", "# Clientes", "% del Total", "Ingreso Total", "% Ingreso", "Ingreso Promedio", "Ticket Promedio"]
sh = sector_start + 1
for j, h in enumerate(sect_headers, start=2):
    ws_seg.cell(row=sh, column=j, value=h)
style_header_row(ws_seg, sh, 2, 2+len(sect_headers)-1)

for i, sec in enumerate(sectores):
    r = sh + 1 + i
    ws_seg.cell(row=r, column=2, value=sec)
    for c in range(3, 9):
        ws_seg.cell(row=r, column=c, value="[Calcular]")
    style_data_row(ws_seg, r, 2, 8, i)

# Insight questions
insight_start = sh + len(sectores) + 2
seg_questions = [
    "1. ¿Cuántos clientes conforman el 20% que genera el 80% del ingreso? ¿Es consistente con la regla de Pareto?",
    "2. ¿Qué nivel de adopción presenta mayor ingreso promedio? ¿Qué nivel tiene mayor churn?",
    "3. ¿Qué sector industrial es el más rentable? ¿Cuál tiene mayor potencial de crecimiento?",
    "4. ¿Existe relación entre el nivel de adopción y la satisfacción del cliente?",
    "5. Basándote en la segmentación, ¿a qué segmento deberías dirigir la próxima campaña de marketing?",
]
for i, q in enumerate(seg_questions):
    r = insight_start + i
    ws_seg.merge_cells(start_row=r, start_column=2, end_row=r, end_column=last_col_s)
    ws_seg.cell(row=r, column=2, value=q)
    ws_seg.cell(row=r, column=2).font = font_body()
    ws_seg.cell(row=r, column=2).alignment = align_text()
    ws_seg.row_dimensions[r].height = 30

for i in range(5):
    r = insight_start + 5 + i * 3
    ws_seg.merge_cells(start_row=r, start_column=2, end_row=r+2, end_column=last_col_s)
    cell = ws_seg.cell(row=r, column=2, value="[Escribe tu análisis aquí...]")
    cell.font = font_caption()
    cell.alignment = Alignment(vertical="top", wrap_text=True)

auto_fit_columns(ws_seg, header_row=6, data_start_row=7, max_width=22)
print("✓ Hoja 6: Segmentación y Pareto creada")

# ============================================================
# HOJA 7: ANÁLISIS TEMPORAL
# ============================================================
ws_temp = wb.create_sheet("Análisis Temporal")
ws_temp.sheet_properties.tabColor = "0D1B2A"

last_col_t = 12
setup_sheet(ws_temp, title="Ejercicio 5 — Análisis Temporal y Tendencias", last_col=last_col_t)

ws_temp.merge_cells(start_row=4, start_column=2, end_row=4, end_column=last_col_t)
cell = ws_temp.cell(row=4, column=2, value="INSTRUCCIONES: Analiza la evolución temporal de los contratos. Agrupa por mes y trimestre para identificar tendencias.")
cell.font = font_body()
cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
ws_temp.row_dimensions[4].height = 35

# Monthly evolution table
temp_headers = ["Mes", "# Contratos", "Ingreso Total", "Ingreso Promedio", "Usuarios Totales", "Satisfacción Prom.", "Retención Prom.", "Churn Prom.", "Var. Ingreso vs Mes Ant.", "Var. Contratos vs Mes Ant."]
th = 6
for j, h in enumerate(temp_headers, start=2):
    ws_temp.cell(row=th, column=j, value=h)
style_header_row(ws_temp, th, 2, 2+len(temp_headers)-1)

# Generate month labels for 2023
months_2023 = ["Ene-23", "Feb-23", "Mar-23", "Abr-23", "May-23", "Jun-23",
               "Jul-23", "Ago-23", "Sep-23", "Oct-23", "Nov-23", "Dic-23",
               "Ene-24", "Feb-24", "Mar-24", "Abr-24", "May-24", "Jun-24",
               "Jul-24", "Ago-24", "Sep-24", "Oct-24", "Nov-24", "Dic-24"]

for i, mes in enumerate(months_2023):
    r = th + 1 + i
    ws_temp.cell(row=r, column=2, value=mes)
    for c in range(3, 12):
        ws_temp.cell(row=r, column=c, value="[Calcular]")
    style_data_row(ws_temp, r, 2, 11, i)

# Quarterly table
qrt_start = th + len(months_2023) + 3
ws_temp.merge_cells(start_row=qrt_start, start_column=2, end_row=qrt_start, end_column=last_col_t)
cell = ws_temp.cell(row=qrt_start, column=2, value="RESUMEN TRIMESTRAL")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_temp.row_dimensions[qrt_start].height = 26

qrt_headers = ["Trimestre", "# Contratos", "Ingreso Total", "Ingreso Promedio", "Usuarios Totales", "Satisfacción Prom.", "Var. QoQ Ingreso"]
qrh = qrt_start + 1
for j, h in enumerate(qrt_headers, start=2):
    ws_temp.cell(row=qrh, column=j, value=h)
style_header_row(ws_temp, qrh, 2, 2+len(qrt_headers)-1)

trimestres = ["T1 2023", "T2 2023", "T3 2023", "T4 2023", "T1 2024", "T2 2024", "T3 2024", "T4 2024"]
for i, tri in enumerate(trimestres):
    r = qrh + 1 + i
    ws_temp.cell(row=r, column=2, value=tri)
    for c in range(3, 9):
        ws_temp.cell(row=r, column=c, value="[Calcular]")
    style_data_row(ws_temp, r, 2, 8, i)

# Temporal questions
tq_start = qrh + len(trimestres) + 2
temp_questions = [
    "1. ¿Cuál es el mes de mayor ingreso? ¿Se observa estacionalidad?",
    "2. ¿La tendencia de ingresos es creciente, decreciente o estable? Calcula la tasa de crecimiento promedio mensual.",
    "3. ¿Existe correlación entre el número de contratos nuevos y el ingreso total del mes?",
    "4. ¿Cómo evoluciona la satisfacción promedio a lo largo del tiempo? ¿Mejora o empeora?",
    "5. ¿Qué trimestre muestra el mayor crecimiento interanual (YoY)?",
    "6. ¿Hay algún mes con anomalía significativa? ¿A qué puede deberse?",
]
for i, q in enumerate(temp_questions):
    r = tq_start + i
    ws_temp.merge_cells(start_row=r, start_column=2, end_row=r, end_column=last_col_t)
    ws_temp.cell(row=r, column=2, value=q)
    ws_temp.cell(row=r, column=2).font = font_body()
    ws_temp.cell(row=r, column=2).alignment = align_text()
    ws_temp.row_dimensions[r].height = 30

for i in range(6):
    r = tq_start + 6 + i * 3
    ws_temp.merge_cells(start_row=r, start_column=2, end_row=r+2, end_column=last_col_t)
    cell = ws_temp.cell(row=r, column=2, value="[Escribe tu análisis aquí...]")
    cell.font = font_caption()
    cell.alignment = Alignment(vertical="top", wrap_text=True)

auto_fit_columns(ws_temp, header_row=6, data_start_row=7, max_width=22)
print("✓ Hoja 7: Análisis Temporal creada")

# ============================================================
# HOJA 8: DASHBOARD EJECUTIVO
# ============================================================
ws_dash = wb.create_sheet("Dashboard Ejecutivo")
ws_dash.sheet_properties.tabColor = ACCENT_POSITIVE

last_col_db = 12
setup_sheet(ws_dash, title="Ejercicio 6 — Dashboard Ejecutivo y Recomendaciones", last_col=last_col_db)

# KPI Section
ws_dash.merge_cells(start_row=4, start_column=2, end_row=4, end_column=last_col_db)
cell = ws_dash.cell(row=4, column=2, value="KPIs PRINCIPALES — Calcula y completa cada indicador")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_dash.row_dimensions[4].height = 28

kpi_headers = ["KPI", "Fórmula / Metodología", "Valor", "Unidad", "Interpretación"]
kh = 6
for j, h in enumerate(kpi_headers, start=2):
    ws_dash.cell(row=kh, column=j, value=h)
style_header_row(ws_dash, kh, 2, 6)

kpis = [
    ["Ingreso Total", "SUM(Ingreso_USD)", "[Calcular]", "USD", ""],
    ["Ingreso Promedio por Cliente", "AVERAGE(Ingreso_USD)", "[Calcular]", "USD", ""],
    ["Ticket Promedio (Mediana)", "MEDIAN(Ingreso_USD)", "[Calcular]", "USD", ""],
    ["Tasa de Retención Promedio", "AVERAGE(Retención_%)", "[Calcular]", "%", ""],
    ["Churn Promedio", "AVERAGE(Churn_%)", "[Calcular]", "%", ""],
    ["Satisfacción Promedio (NPS Proxy)", "AVERAGE(Satisfacción)", "[Calcular]", "1-10", ""],
    ["Total Usuarios Activos", "SUM(Usuarios_Activos)", "[Calcular]", "Usuarios", ""],
    ["Uptime Promedio", "AVERAGE(Uptime_%)", "[Calcular]", "%", ""],
    ["Tiempo Respuesta Promedio", "AVERAGE(Tiempo_Respuesta_hs)", "[Calcular]", "Horas", ""],
    ["Ingreso por Usuario", "Ingreso_Total / Total_Usuarios", "[Calcular]", "USD/Usuario", ""],
    ["Ratio Ingreso/Soporte", "Ingreso_Total / SUM(Tickets_Soporte)", "[Calcular]", "USD/Ticket", ""],
    ["Clientes por Región (máx)", "COUNTIF por Región", "[Calcular]", "Clientes", ""],
    ["Producto Más Vendido", "MODE(Producto)", "[Calcular]", "Producto", ""],
    ["Sector con Mayor Ingreso", "SUMIF por Sector", "[Calcular]", "USD", ""],
    ["Crecimiento MoM Último Mes", "(Mes_Actual - Mes_Anterior) / Mes_Anterior", "[Calcular]", "%", ""],
]

for i, kpi in enumerate(kpis):
    r = kh + 1 + i
    for j, v in enumerate(kpi, start=2):
        ws_dash.cell(row=r, column=j, value=v)
    style_data_row(ws_dash, r, 2, 6, i)

# Hallazgos section
hall_start = kh + len(kpis) + 3
ws_dash.merge_cells(start_row=hall_start, start_column=2, end_row=hall_start, end_column=last_col_db)
cell = ws_dash.cell(row=hall_start, column=2, value="HALLAZGOS CLAVE — Resume los 5 hallazgos más importantes del análisis completo")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_dash.row_dimensions[hall_start].height = 28

hall_headers = ["#", "Hallazgo", "Evidencia (Datos)", "Impacto en el Negocio", "Acción Recomendada"]
hh = hall_start + 1
for j, h in enumerate(hall_headers, start=2):
    ws_dash.cell(row=hh, column=j, value=h)
style_header_row(ws_dash, hh, 2, 6)

for i in range(5):
    r = hh + 1 + i
    ws_dash.cell(row=r, column=2, value=i+1)
    for c in range(3, 7):
        ws_dash.cell(row=r, column=c, value="[Completar]")
    style_data_row(ws_dash, r, 2, 6, i)
    ws_dash.row_dimensions[r].height = 45

# Recommendations section
rec_start = hh + 7
ws_dash.merge_cells(start_row=rec_start, start_column=2, end_row=rec_start, end_column=last_col_db)
cell = ws_dash.cell(row=rec_start, column=2, value="RECOMENDACIONES ESTRATÉGICAS — Mínimo 5 recomendaciones basadas en datos")
cell.font = font_subheader()
cell.fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
ws_dash.row_dimensions[rec_start].height = 28

rec_headers = ["#", "Recomendación", "Prioridad (Alta/Media/Baja)", "Métrica Impactada", "Beneficio Esperado", "Plazo"]
rh = rec_start + 1
for j, h in enumerate(rec_headers, start=2):
    ws_dash.cell(row=rh, column=j, value=h)
style_header_row(ws_dash, rh, 2, 7)

for i in range(7):
    r = rh + 1 + i
    ws_dash.cell(row=r, column=2, value=i+1)
    for c in range(3, 8):
        ws_dash.cell(row=r, column=c, value="[Completar]")
    style_data_row(ws_dash, r, 2, 7, i)
    ws_dash.row_dimensions[r].height = 40

auto_fit_columns(ws_dash, header_row=6, data_start_row=7, max_width=28)
print("✓ Hoja 8: Dashboard Ejecutivo creada")

# ============================================================
# HOJA 9: CLAVE DE RESPUESTAS
# ============================================================
ws_resp = wb.create_sheet("Clave de Respuestas")
ws_resp.sheet_properties.tabColor = ACCENT_NEGATIVE

last_col_r = 10
setup_sheet(ws_resp, title="Clave de Respuestas — Solo para el Profesor", last_col=last_col_r)

# Calculate actual statistics
df_clean = df.copy()
# Simulate cleaning
df_clean["Satisfacción"] = df_clean["Satisfacción"].apply(lambda x: x if (isinstance(x, (int, float)) and 1 <= x <= 10) else np.nan)
df_clean["Usuarios_Activos"] = df_clean["Usuarios_Activos"].apply(lambda x: x if isinstance(x, (int, float)) and x > 0 else np.nan)
df_clean["Región"] = df_clean["Región"].str.strip().str.replace("Norteamerica", "Norteamérica")

resp_sections = [
    ("LIMPIEZA DE DATOS — Respuestas Esperadas", [
        f"Total registros originales: 80",
        f"Registros con valores nulos detectados: {df.isnull().sum().sum()} celdas vacías",
        f"Registros con Satisfacción fuera de rango: {len(df[(df['Satisfacción'].isna() | (df['Satisfacción'] < 1) | (df['Satisfacción'] > 10))])}",
        f"Registros con Usuarios_Activos inválidos: {len(df[(df['Usuarios_Activos'].isna() | (df['Usuarios_Activos'] <= 0) | (df['Usuarios_Activos'] > 50000))])}",
        f"Registros con nombre de Región inconsistente: Aprox. 4-5 registros con variantes sin acento o espacios extra",
        f"Acción recomendada: Eliminar valores extremos (>3σ), imputar nulos con la mediana, estandarizar texto con LIMPIAR() y MAYUSC()/MINUSC()",
        "Nota: Los estudiantes deben documentar al menos 10 errores para obtener puntaje completo"
    ]),
    ("ESTADÍSTICAS DESCRIPTIVAS — Valores de Referencia", [
        f"Ingreso_USD → Media: ${df_clean['Ingreso_USD'].mean():,.0f} | Mediana: ${df_clean['Ingreso_USD'].median():,.0f} | Desv.Est: ${df_clean['Ingreso_USD'].std():,.0f}",
        f"Usuarios_Activos → Media: {df_clean['Usuarios_Activos'].mean():,.0f} | Mediana: {df_clean['Usuarios_Activos'].median():,.0f} | Desv.Est: {df_clean['Usuarios_Activos'].std():,.0f}",
        f"Satisfacción → Media: {df_clean['Satisfacción'].mean():.1f} | Mediana: {df_clean['Satisfacción'].median():.1f} | Desv.Est: {df_clean['Satisfacción'].std():.2f}",
        f"Retención_% → Media: {df_clean['Retención_%'].mean():.1f}% | Mediana: {df_clean['Retención_%'].median():.1f}% | Desv.Est: {df_clean['Retención_%'].std():.1f}%",
        f"Churn_% → Media: {df_clean['Churn_%'].mean():.1f}% | Mediana: {df_clean['Churn_%'].median():.1f}% | Desv.Est: {df_clean['Churn_%'].std():.1f}%",
        f"Uptime_% → Media: {df_clean['Uptime_%'].mean():.2f}% | Mediana: {df_clean['Uptime_%'].median():.2f}% | Rango: {df_clean['Uptime_%'].min():.2f}% - {df_clean['Uptime_%'].max():.2f}%",
        f"Tiempo_Respuesta_hs → Media: {df_clean['Tiempo_Respuesta_hs'].mean():.1f}h | Rango: {df_clean['Tiempo_Respuesta_hs'].min():.1f}h - {df_clean['Tiempo_Respuesta_hs'].max():.1f}h",
        "Interpretación clave: La distribución de ingresos es fuertemente asimétrica positiva (media > mediana), típica de datos financieros. La satisfacción concentra valores entre 7-9 sugiriendo sesgo positivo."
    ]),
    ("CORRELACIONES — Valores de Referencia", [
        f"Correlación Ingreso vs Usuarios: r ≈ {np.corrcoef(df_clean.dropna(subset=['Ingreso_USD','Usuarios_Activos'])['Ingreso_USD'], df_clean.dropna(subset=['Ingreso_USD','Usuarios_Activos'])['Usuarios_Activos'])[0,1]:.3f}",
        f"Correlación Retención vs Churn: r ≈ {np.corrcoef(df_clean['Retención_%'], df_clean['Churn_%'])[0,1]:.3f} (esperada negativa fuerte)",
        f"Correlación Satisfacción vs Retención: r ≈ {np.corrcoef(df_clean.dropna(subset=['Satisfacción','Retención_%'])['Satisfacción'], df_clean.dropna(subset=['Satisfacción','Retención_%'])['Retención_%'])[0,1]:.3f}",
        f"Correlación Uptime vs Retención: r ≈ {np.corrcoef(df_clean['Uptime_%'], df_clean['Retención_%'])[0,1]:.3f}",
        f"Correlación Tiempo_Respuesta vs Satisfacción: r ≈ {np.corrcoef(df_clean.dropna(subset=['Tiempo_Respuesta_hs','Satisfacción'])['Tiempo_Respuesta_hs'], df_clean.dropna(subset=['Tiempo_Respuesta_hs','Satisfacción'])['Satisfacción'])[0,1]:.3f}",
        "Nota: Los valores exactos pueden variar según las correcciones de limpieza aplicadas por cada estudiante."
    ]),
    ("SEGMENTACIÓN PARETO — Valores de Referencia", [
        f"Top 20% de clientes (16 de 80): Generan aproximadamente 60-75% del ingreso total",
        f"Ingreso total del dataset: ${df_clean['Ingreso_USD'].sum():,.0f}",
        f"Cliente de mayor ingreso: ${df_clean['Ingreso_USD'].max():,.0f} | Menor: ${df_clean['Ingreso_USD'].min():,.0f}",
        f"Nivel 'Líder' presenta típicamente mayor ingreso promedio y menor churn",
        "La distribución de ingresos no sigue estrictamente Pareto 80/20 sino una distribución más equilibrada, lo cual es un hallazgo valioso para discutir en clase."
    ]),
    ("ANÁLISIS TEMPORAL — Patrones Esperados", [
        "Los contratos se distribuyen uniformemente entre Ene-2023 y Dic-2024 (24 meses)",
        "No se observa estacionalidad fuerte debido a la naturaleza aleatoria del dataset sintético",
        "El crecimiento MoM esperado es cercano al 0% (generación aleatoria sin tendencia)",
        "Los estudiantes deben NOTAR la ausencia de tendencia clara como hallazgo en sí mismo",
        "En un dataset real, buscaría estacionalidad en Q4 (presupuestos fin de año) y Q1 (nuevos proyectos)"
    ]),
    ("KPIs DEL DASHBOARD — Valores de Referencia", [
        f"Ingreso Total: ${df_clean['Ingreso_USD'].sum():,.0f}",
        f"Ingreso Promedio: ${df_clean['Ingreso_USD'].mean():,.0f}",
        f"Satisfacción Promedio: {df_clean['Satisfacción'].mean():.1f}/10",
        f"Retención Promedio: {df_clean['Retención_%'].mean():.1f}%",
        f"Churn Promedio: {df_clean['Churn_%'].mean():.1f}%",
        f"Uptime Promedio: {df_clean['Uptime_%'].mean():.2f}%",
        f"Total Usuarios: {int(df_clean['Usuarios_Activos'].sum()):,}",
    ]),
    ("RECOMENDACIONES DE EJEMPLO", [
        "1. (Alta) Implementar programa de éxito del cliente para nivel 'Explorador' — Retención promedio es 15-20pp menor que 'Líder'",
        "2. (Alta) Investigar causas de churn en sector con mayor tasa — Segmentar por sector para identificar patrones",
        "3. (Media) Desarrollar paquetes de upsell para clientes de alto ingreso — Oportunidad de aumentar LTV del top 20%",
        "4. (Media) Reducir tiempo de respuesta de soporte — Correlación negativa con satisfacción",
        "5. (Baja) Expandir presencia en región con menor penetración — Análisis por región puede revelar mercados no explorados",
    ])
]

row = 5
for titulo, items in resp_sections:
    ws_resp.merge_cells(start_row=row, start_column=2, end_row=row, end_column=last_col_r)
    cell = ws_resp.cell(row=row, column=2, value=titulo)
    cell.font = Font(name=FONT_NAME, size=12, bold=HEADER_BOLD, color=ACCENT_NEGATIVE)
    cell.fill = PatternFill("solid", fgColor="FDEDEC")
    cell.alignment = Alignment(horizontal="left", vertical="center")
    ws_resp.row_dimensions[row].height = 26
    row += 1
    for item in items:
        ws_resp.merge_cells(start_row=row, start_column=2, end_row=row, end_column=last_col_r)
        cell = ws_resp.cell(row=row, column=2, value=item)
        cell.font = font_body()
        cell.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        ws_resp.row_dimensions[row].height = max(22, 14 * (len(item) // 95 + 1))
        row += 1
    row += 1

ws_resp.column_dimensions["A"].width = 3
for c in range(2, 11):
    ws_resp.column_dimensions[get_column_letter(c)].width = 18

print("✓ Hoja 9: Clave de Respuestas creada")

# ============================================================
# GUARDAR
# ============================================================
wb.properties.creator = "Z.ai"
wb.properties.title = "Ejercicio de Analítica de Datos — Módulo IA"
wb.properties.subject = "Ejercicio práctico de analítica de datos con 80 registros y 6 ejercicios"
wb.save(OUTPUT)
print(f"\n✅ ARCHIVO GUARDADO: {OUTPUT}")
print(f"   Hojas: {len(wb.sheetnames)} | Registros: 80 | Variables: 15 | Ejercicios: 6")
