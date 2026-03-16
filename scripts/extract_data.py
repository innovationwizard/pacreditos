#!/usr/bin/env python3
"""
Extract apartment unit data from 3 Excel files and output a single JSON file.
Company: PUERTA ABIERTA, Department: Créditos
Currency: GTQ (Guatemalan Quetzales)
"""

import json
import re
import os
import zipfile
import xml.etree.ElementTree as ET
from datetime import datetime

import openpyxl

BASE_DIR = "/Users/jorgeluiscontrerasherrera/Documents/_git/pacreditos/ssot"
OUTPUT = "/Users/jorgeluiscontrerasherrera/Documents/_git/pacreditos/data.json"


def parse_area(val):
    """Extract numeric area from strings like '47 m2' or plain numbers."""
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return round(val, 2) if val else None
    s = str(val).strip()
    m = re.match(r'([\d.]+)', s)
    if m:
        return round(float(m.group(1)), 2)
    return None


def safe_num(val):
    """Convert to number or None."""
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return round(val, 2) if val != 0 else 0
        # Actually, 0 is a valid value
    try:
        return round(float(val), 2)
    except (ValueError, TypeError):
        return None


def safe_int(val):
    """Convert to int or None."""
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return int(val)
    try:
        return int(float(str(val)))
    except (ValueError, TypeError):
        return None


def safe_str(val):
    """Convert to stripped string or None."""
    if val is None:
        return None
    s = str(val).strip()
    if s in ('', 'None', '0', 'X', 'x'):
        return None
    return s


def is_disponible_vendor(vendor):
    """Check if vendor field indicates disponible."""
    if vendor is None:
        return True
    return 'disponible' in str(vendor).lower()


def has_client(client_val):
    """Check if there's a real client name."""
    if client_val is None:
        return False
    s = str(client_val).strip()
    return s not in ('', 'X', 'x', '0', 'None')


def determine_status(vendor, client, precio_total):
    """Determine unit status."""
    if is_disponible_vendor(vendor) and not has_client(client):
        return "DISPONIBLE"
    if not has_client(client):
        return "DISPONIBLE"
    # Has client
    pt = safe_num(precio_total)
    if pt is not None and pt > 0:
        return "VENDIDO"
    return "RESERVADO"


def get_income_source(rel_dep, neg_propio, eco_inf, serv_prof, otros=None):
    """Determine income source from X markers."""
    sources = []
    if safe_str(rel_dep) or (isinstance(rel_dep, str) and 'x' in rel_dep.lower()):
        sources.append("Relacion Dependencia")
    if safe_str(neg_propio) or (isinstance(neg_propio, str) and 'x' in neg_propio.lower()):
        sources.append("Negocio Propio")
    if safe_str(eco_inf) or (isinstance(eco_inf, str) and 'x' in eco_inf.lower()):
        sources.append("Economia Informal")
    if safe_str(serv_prof) or (isinstance(serv_prof, str) and 'x' in serv_prof.lower()):
        sources.append("Servicios Profesionales")
    if otros and (safe_str(otros) or (isinstance(otros, str) and 'x' in otros.lower())):
        sources.append("Otros")
    return ", ".join(sources) if sources else None


def check_x(val):
    """Check if a cell has 'X' marker (meaning yes/true)."""
    if val is None:
        return False
    s = str(val).strip().upper()
    return s == 'X'


# ============================================================
# BENESTARE
# ============================================================
def extract_benestare():
    wb = openpyxl.load_workbook(
        os.path.join(BASE_DIR, "Base de datos Apartamentos - Benestare a feb.´26.xlsx"),
        data_only=True
    )
    towers = []

    # --- Torre A ---
    ws = wb["Torre A BENESTARE jul´25"]
    units = []
    for row in ws.iter_rows(min_row=7, max_row=ws.max_row, values_only=True):
        apt = row[1]
        if apt is None:
            continue
        try:
            apt_num = int(apt)
        except (ValueError, TypeError):
            continue

        unit = {
            "apt": str(apt_num),
            "tower": safe_str(row[2]) or "A",
            "model": safe_str(row[3]),
            "level": safe_int(row[4]),
            "area": parse_area(row[5]),
            "bedrooms": safe_int(row[6]),
            "parking": safe_int(row[7]),
            "vendor": safe_str(row[12]),
            "client": safe_str(row[13]),
            "status": determine_status(row[12], row[13], row[43]),
            "precioTotal": safe_num(row[43]),
            "valorInmueble": safe_num(row[44]),
            "enganche": safe_num(row[45]),
            "reserva": safe_num(row[46]),
            "financiamiento": safe_num(row[47]),
            "incomeSource": get_income_source(row[32], row[33], row[34], row[35], row[36] if len(row) > 36 else None),
            "bank": safe_str(row[28]),
            "fha": check_x(row[30]),
            "contado": check_x(row[31]),
            "promesaFirmada": row[21] is not None,
            "cuotasEnganche": safe_int(row[22]),
            "pipedrive": None
        }
        units.append(unit)

    towers.append({
        "name": "Torre A",
        "dataAsOf": "julio 2025",
        "units": units
    })

    # --- Torre B ---
    ws = wb["Torre B benestare al 30dic´25"]
    units = []
    for row in ws.iter_rows(min_row=7, max_row=ws.max_row, values_only=True):
        apt = row[1]
        if apt is None:
            continue
        try:
            apt_num = int(apt)
        except (ValueError, TypeError):
            continue

        # Torre B: financial at 42=PRECIO TOTAL, 43=VALOR TOTAL, 44=ENGANCHE, 45=RESERVA, 46=FINANCIAMIENTO
        unit = {
            "apt": str(apt_num),
            "tower": safe_str(row[2]) or "B",
            "model": safe_str(row[3]),
            "level": safe_int(row[4]),
            "area": parse_area(row[5]),
            "bedrooms": safe_int(row[6]),
            "parking": safe_int(row[7]),
            "vendor": safe_str(row[12]),
            "client": safe_str(row[13]),
            "status": determine_status(row[12], row[13], row[42]),
            "precioTotal": safe_num(row[42]),
            "valorInmueble": safe_num(row[43]),
            "enganche": safe_num(row[44]),
            "reserva": safe_num(row[45]),
            "financiamiento": safe_num(row[46]),
            "incomeSource": get_income_source(row[32], row[33], row[34], row[35]),
            "bank": safe_str(row[28]),
            "fha": check_x(row[30]),
            "contado": check_x(row[31]),
            "promesaFirmada": row[21] is not None,
            "cuotasEnganche": safe_int(row[22]),
            "pipedrive": None
        }
        units.append(unit)

    towers.append({
        "name": "Torre B",
        "dataAsOf": "diciembre 2025",
        "units": units
    })

    # --- Torre C ---
    ws = wb["Torre C benestare al 30dic´25"]
    units = []
    for row in ws.iter_rows(min_row=7, max_row=ws.max_row, values_only=True):
        apt = row[1]
        if apt is None:
            continue
        try:
            apt_num = int(apt)
        except (ValueError, TypeError):
            continue

        # Torre C: same layout as Torre A (43=PRECIO, 44=VALOR, 45=ENGANCHE, 46=RESERVA, 47=FINANCIAMIENTO)
        unit = {
            "apt": str(apt_num),
            "tower": safe_str(row[2]) or "C",
            "model": safe_str(row[3]),
            "level": safe_int(row[4]),
            "area": parse_area(row[5]),
            "bedrooms": safe_int(row[6]),
            "parking": safe_int(row[7]),
            "vendor": safe_str(row[12]),
            "client": safe_str(row[13]),
            "status": determine_status(row[12], row[13], row[43]),
            "precioTotal": safe_num(row[43]),
            "valorInmueble": safe_num(row[44]),
            "enganche": safe_num(row[45]),
            "reserva": safe_num(row[46]),
            "financiamiento": safe_num(row[47]),
            "incomeSource": get_income_source(row[32], row[33], row[34], row[35], row[36] if len(row) > 36 else None),
            "bank": safe_str(row[28]),
            "fha": check_x(row[30]),
            "contado": check_x(row[31]),
            "promesaFirmada": row[21] is not None,
            "cuotasEnganche": safe_int(row[22]),
            "pipedrive": None
        }
        units.append(unit)

    towers.append({
        "name": "Torre C",
        "dataAsOf": "diciembre 2025",
        "units": units
    })

    return {
        "name": "Benestare",
        "deliveryDate": "Enero 2027",
        "towers": towers
    }


# ============================================================
# BOSQUES LAS TAPIAS
# ============================================================
def extract_blt():
    wb = openpyxl.load_workbook(
        os.path.join(BASE_DIR, "Base de datos Apartamentos - Bosques Las Tapias a feb.´26.xlsx"),
        data_only=True
    )
    towers = []

    # --- Torre B ---
    ws = wb["BASE DE DATOS TORRE B"]
    units = []
    for row in ws.iter_rows(min_row=8, max_row=ws.max_row, values_only=True):
        apt = row[3]
        if apt is None:
            continue
        try:
            apt_num = int(apt)
        except (ValueError, TypeError):
            continue

        # All Torre B units have no clients -> DISPONIBLE
        unit = {
            "apt": str(apt_num),
            "tower": safe_str(row[2]) or "B",
            "model": safe_str(row[4]),
            "level": safe_int(row[5]),
            "area": parse_area(row[6]),
            "balcon": parse_area(row[7]),
            "jardin": parse_area(row[8]),
            "bedrooms": safe_int(row[9]),
            "parking": safe_int(row[10]),
            "vendor": safe_str(row[12]),
            "client": safe_str(row[13]),
            "status": "DISPONIBLE",
            "precioTotal": safe_num(row[41]),
            "valorInmueble": safe_num(row[42]),
            "enganche": safe_num(row[43]),
            "reserva": safe_num(row[44]),
            "financiamiento": safe_num(row[45]),
            "incomeSource": get_income_source(row[31], row[32], row[33], row[34]),
            "bank": None,
            "fha": check_x(row[29]),
            "contado": check_x(row[30]),
            "promesaFirmada": row[21] is not None if len(row) > 21 else False,
            "cuotasEnganche": safe_int(row[22]) if len(row) > 22 else None,
            "pipedrive": None
        }
        units.append(unit)

    towers.append({
        "name": "Torre B",
        "dataAsOf": "febrero 2026",
        "units": units
    })

    # --- Torre C ---
    ws = wb["BASE DE DATOS TORRE C Nueva"]
    units = []
    for row in ws.iter_rows(min_row=8, max_row=ws.max_row, values_only=True):
        apt = row[3]
        if apt is None:
            continue
        try:
            apt_num = int(apt)
        except (ValueError, TypeError):
            continue

        # Torre C Nueva: col layout shifted - vendedor=13, client=14
        # Financial: 46=PRECIO TOTAL, 47=VALOR TOTAL, 48=ENGANCHE, 49=RESERVA, 50=FINANCIAMIENTO
        unit = {
            "apt": str(apt_num),
            "tower": safe_str(row[2]) or "C",
            "model": safe_str(row[4]),
            "level": safe_int(row[5]),
            "area": parse_area(row[6]),
            "balcon": parse_area(row[7]),
            "jardin": parse_area(row[8]),
            "bedrooms": safe_int(row[9]),
            "parking": safe_int(row[10]),
            "vendor": safe_str(row[13]),
            "client": safe_str(row[14]),
            "status": determine_status(row[13], row[14], row[46]),
            "precioTotal": safe_num(row[46]),
            "valorInmueble": safe_num(row[47]),
            "enganche": safe_num(row[48]),
            "reserva": safe_num(row[49]),
            "financiamiento": safe_num(row[50]),
            "incomeSource": get_income_source(row[36], row[37], row[38], row[39]),
            "bank": None,
            "fha": check_x(row[34]),
            "contado": check_x(row[35]),
            "promesaFirmada": row[26] is not None,
            "cuotasEnganche": safe_int(row[27]),
            "pipedrive": None
        }
        units.append(unit)

    towers.append({
        "name": "Torre C",
        "dataAsOf": "febrero 2026",
        "units": units
    })

    return {
        "name": "Bosques Las Tapias",
        "deliveryDate": None,
        "towers": towers
    }


# ============================================================
# BOULEVARD 5 - Parse via zipfile + XML
# ============================================================
def extract_b5():
    filepath = os.path.join(BASE_DIR, "Reporte de cumplimiento B5(Recuperado automáticamente).xlsx")
    z = zipfile.ZipFile(filepath)

    # Read shared strings
    ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    ss_xml = z.read('xl/sharedStrings.xml')
    ss_root = ET.fromstring(ss_xml)
    strings = []
    for si in ss_root.findall('main:si', ns):
        text = ''
        for t in si.iter('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t'):
            if t.text:
                text += t.text
        strings.append(text)

    # Parse sheet1 (BOULEVARD 5)
    sheet_xml = z.read('xl/worksheets/sheet1.xml')
    sheet_root = ET.fromstring(sheet_xml)

    def col_letter_to_num(c):
        result = 0
        for ch in c:
            result = result * 26 + (ord(ch) - ord('A') + 1)
        return result - 1

    # Parse all rows into dict of dicts
    all_rows = {}
    for row_el in sheet_root.findall('.//main:row', ns):
        row_num = int(row_el.get('r'))
        if row_num < 6:
            continue  # Skip header rows
        cells = {}
        for cell in row_el.findall('main:c', ns):
            ref = cell.get('r')
            col_letter = re.match(r'([A-Z]+)', ref).group(1)
            col_idx = col_letter_to_num(col_letter)
            cell_type = cell.get('t')
            val_el = cell.find('main:v', ns)
            if val_el is not None and val_el.text:
                if cell_type == 's':
                    val = strings[int(val_el.text)]
                else:
                    val = val_el.text
                cells[col_idx] = val
        if cells:
            all_rows[row_num] = cells

    # Column mapping for B5 (0-indexed):
    # 1=B=No.APTO, 2=C=MODELO, 3=D=NIVEL, 4=E=METRAJE, 5=F=TERRAZA, 6=G=BALCON, 7=H=JARDIN
    # 8=I=HAB, 9=J=PARQUEOS, 10=K=TIPO, 11=L=#PARQUEO, 12=M=MEDIDAS, 13=N=SOTANO, 14=O=BODEGAS
    # 17=R=VENDEDOR, 18=S=PIPEDRIVE, 19=T=1 NOMBRE CLIENTE
    # 42=AQ=REL DEP, 43=AR=NEG PROPIO, 44=AS=SERV PROF, 45=AT=OTROS
    # 46=AU=BANCO PRECALIF, 47=AV=FHA, 48=AW=CONTADO
    # 55=BD=PRECIO TOTAL, 56=BE=VALOR TOTAL, 57=BF=ENGANCHE, 58=BG=RESERVA, 59=BH=FINANCIAMIENTO
    # 62=BK=SIN PROMESA
    # 35=AJ=FECHA FIRMA PROMESA, 36=AK=CUOTAS ENGANCHE

    units = []
    for row_num in sorted(all_rows.keys()):
        cells = all_rows[row_num]

        apt_val = cells.get(1)  # B
        if apt_val is None:
            continue
        try:
            apt_num = int(float(apt_val))
        except (ValueError, TypeError):
            continue

        vendor = cells.get(17)  # R
        client = cells.get(19)  # T
        precio_total_raw = cells.get(55)  # BD

        precio_total = None
        if precio_total_raw is not None:
            try:
                precio_total = round(float(precio_total_raw), 2)
            except (ValueError, TypeError):
                pass

        valor_inmueble_raw = cells.get(56)  # BE
        enganche_raw = cells.get(57)  # BF
        reserva_raw = cells.get(58)  # BG
        financiamiento_raw = cells.get(59)  # BH

        def parse_num(v):
            if v is None:
                return None
            try:
                return round(float(v), 2)
            except (ValueError, TypeError):
                return None

        fha_val = cells.get(47)  # AV
        contado_val = cells.get(48)  # AW
        sin_promesa = cells.get(62)  # BK

        # Income source
        rel_dep = cells.get(42)
        neg_propio = cells.get(43)
        serv_prof = cells.get(44)
        otros = cells.get(45)

        inc_sources = []
        if rel_dep and str(rel_dep).strip().upper() == 'X':
            inc_sources.append("Relacion Dependencia")
        if neg_propio and str(neg_propio).strip().upper() == 'X':
            inc_sources.append("Negocio Propio")
        if serv_prof and str(serv_prof).strip().upper() == 'X':
            inc_sources.append("Servicios Profesionales")
        if otros and str(otros).strip().upper() == 'X':
            inc_sources.append("Otros")

        # Pipedrive
        pipedrive_val = cells.get(18)  # S
        pipedrive = None
        if pipedrive_val and str(pipedrive_val).strip().upper() not in ('', '0', 'X'):
            pipedrive = str(pipedrive_val).strip()

        # Promesa firmada: has date in col 35, AND sin_promesa is NOT marked
        has_promesa_date = cells.get(35) is not None
        has_sin_promesa = sin_promesa is not None and str(sin_promesa).strip().upper() == 'X'
        promesa_firmada = has_promesa_date and not has_sin_promesa

        # Status
        vendor_str = safe_str(vendor)
        client_str = safe_str(client)
        status = determine_status(vendor, client, precio_total_raw)

        unit = {
            "apt": str(apt_num),
            "tower": None,
            "model": safe_str(cells.get(2)),  # C
            "level": safe_int(cells.get(3)),  # D
            "area": parse_area(cells.get(4)),  # E
            "terraza": parse_area(cells.get(5)),  # F
            "balcon": parse_area(cells.get(6)),  # G
            "jardin": parse_area(cells.get(7)),  # H
            "bedrooms": safe_int(cells.get(8)),  # I
            "parking": safe_int(cells.get(9)),  # J
            "vendor": vendor_str,
            "client": client_str,
            "status": status,
            "precioTotal": parse_num(precio_total_raw),
            "valorInmueble": parse_num(valor_inmueble_raw),
            "enganche": parse_num(enganche_raw),
            "reserva": parse_num(reserva_raw),
            "financiamiento": parse_num(financiamiento_raw),
            "incomeSource": ", ".join(inc_sources) if inc_sources else None,
            "bank": safe_str(cells.get(46)),  # AU
            "fha": fha_val is not None and str(fha_val).strip().upper() == 'X',
            "contado": contado_val is not None and str(contado_val).strip().upper() == 'X',
            "promesaFirmada": promesa_firmada,
            "cuotasEnganche": safe_int(cells.get(36)),  # AK
            "pipedrive": pipedrive
        }
        units.append(unit)

    return {
        "name": "Boulevard 5",
        "deliveryDate": None,
        "towers": [{
            "name": "Boulevard 5",
            "dataAsOf": "febrero 2026",
            "units": units
        }]
    }


# ============================================================
# MAIN
# ============================================================
def main():
    print("Extracting Benestare...")
    benestare = extract_benestare()
    print("Extracting Bosques Las Tapias...")
    blt = extract_blt()
    print("Extracting Boulevard 5...")
    b5 = extract_b5()

    result = {
        "projects": [benestare, blt, b5],
        "extractedAt": "2026-03-16",
        "currency": "GTQ"
    }

    with open(OUTPUT, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2, default=str)

    print(f"\nJSON written to {OUTPUT}")
    print(f"\n{'='*60}")
    print("SUMMARY")
    print(f"{'='*60}")

    for project in result["projects"]:
        print(f"\n{project['name']}:")
        for tower in project["towers"]:
            statuses = {}
            for u in tower["units"]:
                s = u["status"]
                statuses[s] = statuses.get(s, 0) + 1
            total = len(tower["units"])
            status_str = ", ".join(f"{k}: {v}" for k, v in sorted(statuses.items()))
            print(f"  {tower['name']}: {total} units ({status_str})")

    total_all = sum(
        len(t["units"])
        for p in result["projects"]
        for t in p["towers"]
    )
    print(f"\nTOTAL UNITS: {total_all}")


if __name__ == "__main__":
    main()
