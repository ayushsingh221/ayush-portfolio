"""Generate the portfolio's PDF resume from the public profile and supplied facts."""
import json
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas

root = Path(__file__).resolve().parents[1]
profile = json.loads((root / 'src/data/profile.json').read_text(encoding='utf-8'))
mark = json.loads((root / 'src/art/mark.json').read_text(encoding='utf-8'))
target = root / 'public' / profile['resume'].lstrip('/')
pdf = canvas.Canvas(str(target), pagesize=A4, pageCompression=1)
pdf.setTitle(profile['name'] + ' | Product Designer')
pdf.setAuthor(profile['name'])
pdf.setSubject('Professional profile and selected product design projects')
width, height = A4
ink, muted, lime, light = '#171a16', '#51584e', '#c5ff4a', '#d8ded3'
x = 44


def write(text, y, size=10.6, font='Helvetica', color=ink, left=x):
    pdf.setFont(font, size)
    pdf.setFillColor(HexColor(color))
    pdf.drawString(left, y, text)


def paragraph(text, y, max_width=504, size=10.6, leading=15):
    for line in simpleSplit(text, 'Helvetica', size, max_width):
        write(line, y, size, color=muted)
        y -= leading
    return y


def section(label, y):
    write(label.upper(), y, 9.4, 'Helvetica-Bold', '#4d5f37')
    pdf.setStrokeColor(HexColor('#d6dbcF'))
    pdf.setLineWidth(.6)
    pdf.line(x, y-7, width-x, y-7)


def link(label, url, left, y):
    write(label, y, 10, color=light, left=left)
    length = pdf.stringWidth(label, 'Helvetica', 10)
    pdf.linkURL(url, (left, y-2, left+length, y+9), relative=0, thickness=0)


pdf.setFillColor(HexColor('#11140f'))
pdf.rect(0, height-172, width, 172, stroke=0, fill=1)
write('PRODUCT DESIGNER   /   UI & UX   /   INDIA', height-42, 9.1, 'Helvetica-Bold', lime)
write(profile['name'], height-83, 33, 'Helvetica-Bold', '#f5f5f2')
link(profile['email'], 'mailto:'+profile['email'], x, height-113)
link(profile['phone'], profile['phoneHref'], 280, height-113)
link('LinkedIn profile', profile['linkedin'], x, height-137)
link('Behance portfolio', profile['behance'], 143, height-137)
for i, poly in enumerate(mark['polygons']):
    pdf.setFillColor(HexColor(lime if i == len(mark['polygons'])-1 else '#e3e8dc'))
    shape = pdf.beginPath()
    for j, (px, py) in enumerate(poly):
        xx, yy = width-104+px*.68, height-28-py*.68
        if j == 0: shape.moveTo(xx, yy)
        else: shape.lineTo(xx, yy)
    shape.close()
    pdf.drawPath(shape, stroke=0, fill=1)

section('Profile', 638)
paragraph('Product Designer with '+profile['experience']+' of relevant experience and a Computer Science background. I turn complex workflows into intuitive digital products, with a focus on SaaS, AI-powered tools, and dashboard design.', 610)

section('Selected projects', 538)
projects = [
    ('ClosePilot AI', 'Finance operations',
     'An AI-powered workspace for identifying, prioritizing, and resolving month-end close exceptions such as missing invoices and reconciliation mismatches.'),
    ('RecruitAI', 'Human resources',
     'A hiring platform that brings resume shortlisting, AI-assisted video screening, and team management into one recruitment workflow.'),
    ('Mechatech Smart Dashboard', 'Enterprise SaaS',
     'A construction management dashboard for monitoring project progress, budgets, attendance, approvals, and delays across sites.'),
    ('Practo Redesign', 'Healthcare',
     'An independent UX exploration of healthcare discovery, clinician comparison, and appointment booking.'),
]
for i, (title, category, text) in enumerate(projects):
    y = 511 - i*60
    write(title, y, 13.2, 'Helvetica-Bold')
    pdf.setFont('Helvetica', 9)
    pdf.setFillColor(HexColor(muted))
    pdf.drawRightString(width-x, y+1, category)
    paragraph(text, y-17, size=10.2, leading=13.8)

section('Design practice & tools', 261)
paragraph('User research, UX strategy, interaction design, wireframing, prototyping, design systems, information architecture, and usability testing.', 234)
paragraph('Figma, FigJam, Adobe Creative Suite, and AI-powered design tools.', 193)
paragraph('HTML, CSS, JavaScript fundamentals, and AI product workflows.', 171)

section('Education', 128)
write(profile['education'], 101, 13.2, 'Helvetica-Bold')
pdf.setStrokeColor(HexColor('#d6dbcf'))
pdf.line(x, 54, width-x, 54)
write(profile['name']+'  /  '+profile['role'], 38, 8.5, color=muted)
pdf.showPage()
pdf.save()
print(target)
