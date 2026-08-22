from __future__ import annotations

import os
import sys
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_ALIGN_VERTICAL
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Mm, Pt, RGBColor

DOCS_DIR = Path(__file__).resolve().parents[1]
ROOT = DOCS_DIR.parent
ASSETS = DOCS_DIR / "assets"
OUT = DOCS_DIR / "Smart_Contact_Manager_Internship_Report.docx"
TABLE_HELPERS = Path(r"C:\Users\adive\.codex\plugins\cache\openai-primary-runtime\documents\26.819.11345\skills\documents\scripts")
sys.path.insert(0, str(TABLE_HELPERS))
from table_geometry import apply_table_geometry, column_widths_from_weights, section_content_width_dxa  # noqa: E402


AUTHOR = "Aditya Verma"
REGISTRATION = "________________________"
MENTOR = "________________________"
INSTITUTION = "________________________"
TRAINING_PARTNER = "Edu Niketan Private Limited"
PROGRAMME = "Job Ready DSA Boot Camp Using Java (With LeetCode)"
PERIOD = "15 June 2026 to 30 July 2026"
SUBMISSION_DATE = "20 August 2026"
PROJECT_TITLE = "Smart Contact Manager: A Zero-Dependency Java REST and Modern CRM Web Client Architecture"


def set_font(run, name="Times New Roman", size=None, bold=None, italic=None, color=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color is not None:
        run.font.color.rgb = RGBColor(*color)
    return run


def set_paragraph_spacing(paragraph, before=0, after=0, line=1.15):
    pf = paragraph.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_border(cell, color="B7C3D0", size="6"):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        tag = qn(f"w:{edge}")
        element = borders.find(tag)
        if element is None:
            element = OxmlElement(f"w:{edge}")
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:color"), color)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def add_page_field(paragraph):
    run = paragraph.add_run("Page | ")
    set_font(run, size=9, color=(80, 80, 80))
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, separate, text, end])


def set_keep_with_next(paragraph):
    p_pr = paragraph._p.get_or_add_pPr()
    keep = OxmlElement("w:keepNext")
    p_pr.append(keep)


def set_keep_lines(paragraph):
    p_pr = paragraph._p.get_or_add_pPr()
    keep = OxmlElement("w:keepLines")
    p_pr.append(keep)


def add_text(document, text, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=0, after=6, bold=False, italic=False):
    p = document.add_paragraph()
    p.alignment = align
    set_paragraph_spacing(p, before, after, 1.15)
    set_keep_lines(p)
    run = p.add_run(text)
    set_font(run, size=12, bold=bold, italic=italic)
    return p


def add_bullet(document, text):
    p = document.add_paragraph(style="List Bullet")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    set_paragraph_spacing(p, 0, 5, 1.15)
    for run in p.runs:
        set_font(run, size=12)
    run = p.add_run(text)
    set_font(run, size=12)
    return p


def add_numbered(document, text):
    p = document.add_paragraph(style="List Number")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    set_paragraph_spacing(p, 0, 5, 1.15)
    for run in p.runs:
        set_font(run, size=12)
    run = p.add_run(text)
    set_font(run, size=12)
    return p


def add_chapter(document, title):
    p = document.add_heading(title.upper(), level=1)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 0, 16, 1.15)
    set_keep_with_next(p)
    for run in p.runs:
        set_font(run, size=14, bold=True)
    return p


def add_section(document, title):
    p = document.add_heading(title, level=2)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    set_paragraph_spacing(p, 10, 6, 1.15)
    set_keep_with_next(p)
    for run in p.runs:
        set_font(run, size=12, bold=True)
    return p


def add_caption(document, text):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 3, 10, 1.0)
    run = p.add_run(text)
    set_font(run, size=10, italic=True)
    return p


def add_code(document, code):
    p = document.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.35)
    p.paragraph_format.right_indent = Cm(0.35)
    set_paragraph_spacing(p, 2, 10, 1.0)
    set_keep_lines(p)
    p_pr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), "F3F5F7")
    p_pr.append(shd)
    lines = code.split("\n")
    for index, line in enumerate(lines):
        run = p.add_run(line)
        set_font(run, name="Courier New", size=8.5)
        if index < len(lines) - 1:
            run.add_break()
    return p


def add_table(document, headers, rows, weights):
    table = document.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    table.alignment = 0
    header = table.rows[0]
    set_repeat_table_header(header)
    for i, label in enumerate(headers):
        cell = header.cells[i]
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_shading(cell, "D9EAF7")
        set_cell_border(cell)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_paragraph_spacing(p, 0, 0, 1.0)
        run = p.add_run(label)
        set_font(run, size=10, bold=True)
    for row_values in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row_values):
            cell = cells[i]
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_border(cell)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if len(str(value)) < 26 else WD_ALIGN_PARAGRAPH.LEFT
            set_paragraph_spacing(p, 0, 0, 1.0)
            run = p.add_run(str(value))
            set_font(run, size=9.5)
    width = section_content_width_dxa(document.sections[0])
    widths = column_widths_from_weights(weights, width)
    apply_table_geometry(table, widths, table_width_dxa=sum(widths))
    document.add_paragraph().paragraph_format.space_after = Pt(2)
    return table


def add_cover(document):
    for _ in range(5):
        p = document.add_paragraph()
        p.paragraph_format.space_after = Pt(8)
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 0, 10, 1.15)
    set_font(p.add_run("SUMMER TRAINING/INTERNSHIP REPORT"), size=16, bold=True)
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 0, 28, 1.15)
    set_font(p.add_run("(Term June-July 2026)"), size=12)
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 0, 8, 1.15)
    set_font(p.add_run("Project Title:"), size=13, bold=True)
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 0, 24, 1.15)
    set_font(p.add_run(PROJECT_TITLE), size=15, bold=True)
    for label, value in [
        ("Submitted by:", AUTHOR),
        ("Registration Number:", REGISTRATION),
        ("Training Programme:", PROGRAMME),
        ("Under the Guidance of:", MENTOR),
        ("Training Partner:", TRAINING_PARTNER),
        ("Institution / Department:", INSTITUTION),
    ]:
        p = document.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_paragraph_spacing(p, 0, 5, 1.1)
        set_font(p.add_run(label), size=12, bold=True)
        p = document.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_paragraph_spacing(p, 0, 8, 1.1)
        set_font(p.add_run(value), size=12)
    document.add_page_break()


def add_declaration(document):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 40, 20, 1.15)
    set_font(p.add_run("DECLARATION"), size=14, bold=True)
    add_text(document, f"I, {AUTHOR}, hereby declare that the Summer Training / Internship Project entitled \"{PROJECT_TITLE}\" represents work undertaken and completed by me during the {PROGRAMME} conducted by {TRAINING_PARTNER}. This report is based on the source code, test runner, Docker configuration, and web client included with the project.")
    add_text(document, "The work presented in this report is my original implementation except where references have been acknowledged. The results, observations, and testing statements have been recorded in good faith. This project report has not been submitted, either completely or partially, to any other institution for the award of a degree or diploma.")
    for _ in range(8):
        document.add_paragraph()
    for line in [f"Name: {AUTHOR}", f"Registration No.: {REGISTRATION}", f"Date: {SUBMISSION_DATE}"]:
        p = document.add_paragraph()
        set_paragraph_spacing(p, 0, 2, 1.0)
        set_font(p.add_run(line), size=12)
    document.add_page_break()


def add_certificate(document):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 40, 20, 1.15)
    set_font(p.add_run("CERTIFICATE"), size=14, bold=True)
    add_text(document, f"This is to certify that the Summer Training / Internship Project report entitled \"{PROJECT_TITLE}\" has been prepared by {AUTHOR}, Registration Number {REGISTRATION}, under the {PROGRAMME}. The work demonstrates the design and implementation of a zero-dependency Java REST application with a modern CRM web client.")
    add_text(document, f"The project was completed during the training period {PERIOD}. The report has been prepared for academic or programme evaluation and may be certified by the designated faculty mentor or training supervisor after review.")
    for _ in range(8):
        document.add_paragraph()
    table = document.add_table(rows=2, cols=2)
    table.alignment = 0
    for col, text in enumerate(["________________________\nFaculty Mentor / Supervisor", "________________________\nTraining Coordinator / Reviewer"]):
        cell = table.cell(0, col)
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_paragraph_spacing(p, 0, 0, 1.0)
        for part in text.split("\n"):
            run = p.add_run(part)
            set_font(run, size=11)
            run.add_break()
    for cell in table.rows[1].cells:
        cell._tc.get_or_add_tcPr().append(OxmlElement("w:tcBorders"))
    widths = column_widths_from_weights([1, 1], section_content_width_dxa(document.sections[0]))
    apply_table_geometry(table, widths, table_width_dxa=sum(widths))
    document.add_paragraph()
    p = document.add_paragraph()
    set_paragraph_spacing(p, 10, 2, 1.0)
    set_font(p.add_run(f"Training Partner: {TRAINING_PARTNER}"), size=11)
    p = document.add_paragraph()
    set_paragraph_spacing(p, 0, 2, 1.0)
    set_font(p.add_run(f"Training Period: {PERIOD}"), size=11)
    p = document.add_paragraph()
    set_paragraph_spacing(p, 0, 2, 1.0)
    set_font(p.add_run(f"Date: {SUBMISSION_DATE}"), size=11)
    document.add_page_break()


def add_acknowledgement(document):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 40, 20, 1.15)
    set_font(p.add_run("ACKNOWLEDGEMENT"), size=14, bold=True)
    add_text(document, f"I express my sincere gratitude to the coordinators and instructors of the {PROGRAMME} programme at {TRAINING_PARTNER}. Their learning environment and practical focus provided the foundation for this project.")
    add_text(document, "I am thankful to my faculty mentor and reviewers for their guidance during the preparation of this report. I also acknowledge the Java and web-development communities whose documentation helped inform the implementation of the HTTP server, client-side interface, Docker packaging, and the vCard sharing feature.")
    add_text(document, "Finally, I thank my family and friends for their encouragement and support throughout the training period and project development.")
    for _ in range(8):
        document.add_paragraph()
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_paragraph_spacing(p, 0, 2, 1.0)
    set_font(p.add_run(AUTHOR), size=12)
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_paragraph_spacing(p, 0, 2, 1.0)
    set_font(p.add_run(f"Registration No.: {REGISTRATION}"), size=11)
    document.add_page_break()


def add_toc(document, toc):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 20, 15, 1.15)
    set_font(p.add_run("TABLE OF CONTENTS"), size=14, bold=True)
    for label, page in toc:
        p = document.add_paragraph()
        p.paragraph_format.tab_stops.add_tab_stop(Inches(6.15), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        set_paragraph_spacing(p, 0, 3, 1.0)
        run = p.add_run(label + "\t" + page)
        set_font(run, size=11)
    document.add_page_break()


def add_chapter_one(document):
    add_chapter(document, "CHAPTER 1: INTRODUCTION OF ORGANIZATION")
    add_section(document, "1.1 About the Training / Internship Programme")
    add_text(document, f"The summer training was undertaken through {TRAINING_PARTNER} as part of the {PROGRAMME}. The completion certificate records the programme period as {PERIOD}. The programme places Java programming and problem-solving practice at the centre of its learning objectives.")
    add_text(document, "For the project component, the work was extended from core Java programming into a complete contact-management application. The project therefore combines an object-oriented domain model, input validation, collection-based data handling, HTTP request processing, a browser user interface, automated tests, and container packaging.")
    add_section(document, "1.2 About the Smart Contact Manager")
    add_text(document, "Smart Contact Manager is a lightweight customer relationship management (CRM) application for organizing personal and professional contacts. It maintains each contact's identity, phone number, email address, company, tags, favorite status, notes, avatar, and date added. The application offers a Java command-line interface as well as a browser-based single-page interface.")
    add_text(document, "The system deliberately avoids heavyweight frameworks. The Java SE HTTP server provides REST endpoints; a custom JsonUtils class serializes and parses the limited contact payload; ContactManager maintains both a HashMap for direct lookup and an ArrayList for ordered views. On the client side, standard HTML, CSS, and JavaScript provide search, sorting, tag organization, bulk import/export, QR sharing, analytics, and auto-saving notes.")


def add_chapter_two(document):
    document.add_page_break()
    add_chapter(document, "CHAPTER 2: SUMMER TRAINING COURSE / INTERNSHIP CONTENT DETAIL")
    add_section(document, "2.1 Development Schedule")
    add_text(document, "The certificate establishes the overall training period. The following six-stage schedule summarizes the implementation progression represented by the project codebase and report.")
    add_table(document, ["Stage", "Focus", "Representative outcome"], [
        ("1", "Requirements and contact model", "Defined the Contact entity and its core fields."),
        ("2", "Collection-based business logic", "Implemented add, retrieve, update, delete, search, and sorting operations."),
        ("3", "Validation and data interchange", "Added email/phone validation and contact JSON serialization."),
        ("4", "REST web server", "Exposed contact operations through Java SE HTTP contexts."),
        ("5", "Modern web client", "Built contact cards, drawers, imports/exports, tags, analytics, and vCard QR sharing."),
        ("6", "Verification and delivery", "Executed automated assertions and packaged the application for Docker deployment."),
    ], [0.6, 1.5, 2.8])
    add_section(document, "2.2 Assessment Components")
    add_text(document, "The report evaluates the project through source-code evidence and an executable test runner. The main assessment components are listed below.")
    for item in [
        "A working Java application with both command-line and browser interaction paths.",
        "A REST API that supports contact creation, retrieval, updates, deletion, and favorite toggling.",
        "A responsive web client with client-side user experience features beyond basic CRUD.",
        "An automated ContactManagerTest runner covering core data-management behavior.",
        "A Dockerfile that compiles the Java source and runs the application on the configured PORT.",
        "This project report, documenting the implementation, verification results, limitations, and future scope.",
    ]:
        add_bullet(document, item)


def add_chapter_three(document):
    document.add_page_break()
    add_chapter(document, "CHAPTER 3: SUMMER TRAINING / INTERNSHIP PROJECT DETAIL")
    add_text(document, "This project implements a Smart Contact Manager as a zero-dependency Java REST service with a modern CRM web client. The goal is to make contact information easy to organize and act upon without requiring a framework-based runtime or external database for the core application path.")
    add_section(document, "3.1 Problem Statement")
    add_text(document, "Contact lists quickly become difficult to navigate when a user needs to search across names, companies, email addresses, phone numbers, and tags; distinguish important contacts; record follow-up notes; and move data into or out of another tool. A conventional solution often introduces server frameworks, third-party JSON libraries, and database infrastructure that add operational overhead for a small, self-contained application.")
    add_text(document, "The problem addressed by this project is to provide a usable contact-management workspace that offers these high-value operations while relying on Java SE, browser APIs, and an in-memory data model. The solution must validate contact data, avoid accidental duplicates, expose predictable HTTP endpoints, and present a responsive experience for managing contacts.")
    add_section(document, "3.2 Project Outcomes")
    for item in [
        "Created a Contact entity that stores identity, communication, organization, tagging, favorite, note, avatar, and date information.",
        "Implemented CRUD operations with direct ID lookup, case-insensitive search, and multiple sorting modes.",
        "Added validation for required names, email format, phone format, duplicate phone numbers, and duplicate email addresses.",
        "Exposed browser-accessible JSON endpoints through Java SE's HttpServer package.",
        "Built a single-page workspace for search, tag filtering, contact-card views, import/export, analytics, and note auto-save.",
        "Verified manager behavior with 34 passing automated assertions and included container deployment instructions.",
    ]:
        add_bullet(document, item)
    add_section(document, "3.3 System Architecture and Processing Workflow")
    add_text(document, "The application follows a decoupled client-server structure. The web client sends JSON requests over HTTP to ContactWebServer. The server routes the request to ContactManager, which synchronizes the contact map and ordered list. JsonUtils converts contact objects to or from JSON, and InputValidator enforces core input rules before a contact is stored.")
    document.add_picture(str(ASSETS / "architecture.png"), width=Inches(6.45))
    add_caption(document, "Figure 1: System architecture of the Smart Contact Manager.")
    add_text(document, "Records are intentionally stored in memory. This makes the project lightweight and easy to start, but it also means records are not retained after the process exits. The limitation is addressed further in Chapter 4 and Chapter 5.")
    document.add_picture(str(ASSETS / "workflow.png"), width=Inches(6.45))
    add_caption(document, "Figure 2: Contact creation and update workflow.")
    add_section(document, "3.4 Technologies Used")
    add_table(document, ["Technology", "Role in the project", "Reason for use"], [
        ("Java SE", "Domain model, logic, CLI, and HTTP server", "Uses standard platform libraries without a framework runtime."),
        ("com.sun.net.httpserver", "REST request handling", "Provides built-in HTTP contexts and response control."),
        ("Java Collections", "HashMap and ArrayList contact storage", "Supports direct lookup and ordered list operations."),
        ("Regular expressions", "JSON field parsing and input validation", "Keeps the contact payload implementation dependency-free."),
        ("HTML5 / CSS3 / ES6", "Single-page user interface", "Provides browser-native layout, events, fetch, and FileReader APIs."),
        ("Docker / Eclipse Temurin 21", "Build and deployment packaging", "Compiles source in a build stage and runs a JRE image."),
    ], [1.2, 2.15, 2.55])
    add_section(document, "3.5 Module-wise Breakdown")
    add_table(document, ["Module", "Responsibility", "Key behavior"], [
        ("Contact", "Represents a contact record", "Generates a short UUID-based ID and stores profile, tags, notes, avatar, and date fields."),
        ("ContactManager", "Business operations", "Maintains map/list storage, searches fields, sorts views, and detects duplicate email or phone values."),
        ("InputValidator", "Input checks", "Uses email and phone patterns plus non-empty name validation."),
        ("JsonUtils", "Data interchange", "Serializes contacts and parses the application's JSON shape using regular expressions."),
        ("ContactWebServer", "HTTP and static-file layer", "Serves the web client, applies CORS headers, and handles API operations."),
        ("web/app.js", "Browser application behavior", "Loads contacts and implements drawers, auto-save, import/export, analytics, QR, and tag management."),
    ], [1.3, 1.65, 2.95])
    add_section(document, "3.6 Verification and Testing")
    add_text(document, "The ContactManagerTest runner was executed against the compiled project. It completed successfully with 34 passing assertions. The cases cover retrieval, duplicate handling, multi-field search, alphabetical and favorite-first sorting, update operations, and deletion.")
    add_table(document, ["Test area", "Evidence from the executed suite", "Result"], [
        ("Create and retrieve", "Retrieval by short ID and total-contact count", "Pass"),
        ("Duplicate controls", "Phone normalization and case-insensitive email checks", "Pass"),
        ("Search", "Name, company, tag, email, and empty-query searches", "Pass"),
        ("Sorting", "A-Z, Z-A, and favorite-first ordering", "Pass"),
        ("Update and delete", "Updated fields, removal, and null lookup after deletion", "Pass"),
    ], [1.55, 3.45, 0.65])
    add_section(document, "3.7 Learning Outcomes")
    for item in [
        "Applied object-oriented Java to a complete domain model rather than isolated programming exercises.",
        "Worked with Java collections to balance direct lookup and user-facing ordering needs.",
        "Learned how to expose structured application behavior through REST-style HTTP endpoints.",
        "Practiced client-side asynchronous programming using fetch requests and browser event handlers.",
        "Gained experience packaging a Java application with a multi-stage Docker build.",
        "Strengthened testing discipline by validating normal, duplicate, search, sorting, update, and deletion behavior.",
    ]:
        add_bullet(document, item)


def add_chapter_four(document):
    document.add_page_break()
    add_chapter(document, "CHAPTER 4: SOURCE CODE AND SYSTEM SNAPSHOTS")
    add_section(document, "4.1 Key Implementation Snippets")
    add_text(document, "The following excerpts are taken from the project source files and illustrate the implementation approach.")
    add_section(document, "A. Java SE HTTP server setup")
    add_code(document, "server.createContext(\"/\", new StaticHandler());\nserver.createContext(\"/api/contacts\", new ApiHandler());\nserver.setExecutor(Executors.newCachedThreadPool());")
    add_text(document, "The server registers a static-content context and a contact API context. A cached thread pool allows incoming HTTP requests to be handled concurrently.")
    add_section(document, "B. Custom JSON string-field parsing")
    add_code(document, "private static String getStringField(String json, String key) {\n    Pattern pattern = Pattern.compile(\"\\\"\" + key + \"\\\"\\\\s*:\\\\s*\\\"([^\\\"]*)\\\"\");\n    Matcher matcher = pattern.matcher(json);\n    if (matcher.find()) {\n        return unescapeJson(matcher.group(1));\n    }\n    return \"\";\n}")
    add_text(document, "JsonUtils implements the bounded contact-payload format without introducing an external serialization library. The parser is intentionally narrow and is most appropriate for the controlled payload created by this application.")
    add_section(document, "C. Duplicate phone-number detection")
    add_code(document, "String cleanPhone = phone.replaceAll(\"\\\\D\", \"\");\nreturn contactList.stream()\n    .filter(c -> excludeId == null || !c.getId().equals(excludeId))\n    .map(c -> c.getPhoneNumber().replaceAll(\"\\\\D\", \"\"))\n    .anyMatch(cleanPhone::equals);")
    add_text(document, "This comparison strips non-digit characters before matching phone numbers. The same contact can be excluded while it is being edited, which prevents false duplicate warnings during updates.")
    add_section(document, "D. Debounced notes auto-save")
    add_code(document, "function queueNotesSave() {\n    elements.notesStatus.textContent = 'Saving...';\n    if (notesSaveTimeout) clearTimeout(notesSaveTimeout);\n    notesSaveTimeout = setTimeout(() => {\n        executeNotesSave();\n    }, 1500);\n}")
    add_text(document, "The browser client waits 1.5 seconds after the last input event before issuing the update request. Closing the detail drawer also triggers any outstanding save operation.")
    add_section(document, "4.2 System Snapshots")
    add_text(document, "The dashboard below was captured from the Smart Contact Manager running locally with its initial sample contacts. It shows the dark workspace, sidebar search and tag navigation, favorite indicators, and responsive contact cards.")
    document.add_picture(str(ASSETS / "dashboard.png"), width=Inches(6.45))
    add_caption(document, "Figure 3: Smart Contact Manager dashboard with sample contact records.")
    add_section(document, "4.3 Interface Functions Observed in the Codebase")
    add_table(document, ["Interface function", "Implementation evidence"], [
        ("Search and tag filtering", "Search input, organizer tag buttons, and filter state in the web client."),
        ("Contact detail drawer", "Displays contact data, favorite action, QR sharing, and notes log."),
        ("Import and export", "Client-side CSV parser plus JSON/CSV download routines."),
        ("Workspace analytics", "Favorite percentage ring plus organization and tag distributions."),
        ("Avatar management", "Preset avatar links and browser FileReader handling for uploaded images."),
        ("Global tag management", "Renames or deletes matching tags by updating affected contacts."),
    ], [1.95, 4.05])
    add_section(document, "4.4 Limitations of the Project")
    for item in [
        "Contact records are stored only in memory and are not retained after the server process stops.",
        "The custom regex-based JSON parser is designed for the project's contact payload and is not a general-purpose JSON implementation.",
        "The QR sharing feature depends on an external QR-code service when a code is requested.",
        "The project does not implement authentication, authorization, encrypted data storage, or multi-user collaboration.",
        "Browser-based import validation depends on the shape and quality of incoming CSV or JSON data.",
    ]:
        add_bullet(document, item)


def add_chapter_five(document):
    document.add_page_break()
    add_chapter(document, "CHAPTER 5: CONCLUSION AND FUTURE ENHANCEMENTS")
    add_section(document, "5.1 Conclusion")
    add_text(document, "The Smart Contact Manager demonstrates that a practical browser-based CRM workspace can be built using a lightweight Java SE foundation. The project unifies a contact entity, collection-based logic, validation, JSON interchange, a built-in HTTP server, and a feature-rich web client without requiring a conventional framework stack.")
    add_text(document, "The executed test runner confirms that the manager layer handles its core responsibilities: retrieval, duplicate detection, search, ordering, update, and deletion. The web interface adds practical tools such as tags, favorites, imports/exports, contact-card QR sharing, analytics, avatars, and debounced notes. The Docker configuration provides a reproducible path to compile and run the application with a configurable PORT.")
    add_text(document, "The main architectural trade-off is intentional: low deployment complexity is achieved by keeping data in memory and by using a constrained custom JSON implementation. These choices keep the project focused and easy to understand while defining clear next steps for a production-scale version.")
    add_section(document, "Project Summary")
    add_table(document, ["Project aspect", "Outcome"], [
        ("Application type", "Java REST service with single-page contact-management client"),
        ("Core storage", "In-memory HashMap for direct lookup plus ArrayList for ordered operations"),
        ("Key capabilities", "CRUD, search, sort, tags, favorites, notes, avatar, import/export, analytics, QR sharing"),
        ("Verification", "34 automated ContactManager assertions completed successfully"),
        ("Deployment", "Multi-stage Docker build based on Eclipse Temurin JDK/JRE 21"),
    ], [1.65, 4.35])
    add_section(document, "Novelty of the Project")
    add_text(document, "The project's distinctive contribution is its combination of a dependency-light Java backend with a visually modern CRM frontend. It demonstrates that features commonly associated with larger frameworks - REST APIs, CORS support, live detail editing, CSV/JSON portability, workspace analytics, and QR contact sharing - can be organized through standard Java and browser APIs for a focused application.")
    add_section(document, "5.2 Future Enhancements")
    for item in [
        "Introduce persistent storage through a relational database or embedded store, together with migration and backup support.",
        "Replace the bounded regex parser with a standards-compliant JSON library when dependency policy permits it.",
        "Add authentication, role-based authorization, audit logs, and secure handling of personal data.",
        "Support multi-user workspaces, synchronization, and conflict handling for shared contact lists.",
        "Add API documentation, richer integration tests, and browser-based end-to-end regression tests.",
        "Provide offline vCard/QR generation and configurable third-party-service options.",
        "Deploy the Docker image to a cloud host with health checks, persistent volume support, and monitoring.",
    ]:
        add_bullet(document, item)


def add_chapter_six(document):
    document.add_page_break()
    add_chapter(document, "CHAPTER 6: BIBLIOGRAPHY")
    add_text(document, "The following references informed the project implementation and report:", align=WD_ALIGN_PARAGRAPH.LEFT)
    references = [
        "Oracle. Java Platform, Standard Edition Documentation: com.sun.net.httpserver package.",
        "Oracle. Java Platform, Standard Edition Documentation: java.util.concurrent.Executors.",
        "S. Bradner, Ed. vCard MIME Directory Profile, IETF RFC 2426, September 1998.",
        "W3C. File API, browser FileReader interface documentation.",
        "MDN Web Docs. Fetch API and Web Platform API documentation.",
        "Docker, Inc. Dockerfile reference and multi-stage build documentation.",
        "Smart Contact Manager source code: src/ and web/ directories, project workspace, accessed August 2026.",
        "Edu Niketan Private Limited. Job Ready DSA Boot Camp Using Java (With LeetCode) completion certificate, issued for the period 15 June 2026 to 30 July 2026.",
    ]
    for item in references:
        add_numbered(document, item)
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 24, 0, 1.0)
    set_font(p.add_run("~~~~~~~~~~~~~~~~~~~~~~~~~~~ end of report ~~~~~~~~~~~~~~~~~~~~~~~~~~~"), size=10, italic=True)


def configure_document(document):
    section = document.sections[0]
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)
    section.top_margin = Inches(0.75)
    section.bottom_margin = Inches(0.75)
    section.header_distance = Inches(0.35)
    section.footer_distance = Inches(0.35)

    styles = document.styles
    normal = styles["Normal"]
    normal.font.name = "Times New Roman"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Times New Roman")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Times New Roman")
    normal.font.size = Pt(12)
    normal.paragraph_format.line_spacing = 1.15
    normal.paragraph_format.space_after = Pt(6)

    for name, size in (("Heading 1", 14), ("Heading 2", 12)):
        style = styles[name]
        style.font.name = "Times New Roman"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Times New Roman")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Times New Roman")
        style.font.size = Pt(size)
        style.font.bold = True

    for name in ("List Bullet", "List Number"):
        style = styles[name]
        style.font.name = "Times New Roman"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Times New Roman")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Times New Roman")
        style.font.size = Pt(12)
        style.paragraph_format.space_after = Pt(5)

    header = section.header
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_paragraph_spacing(p, 0, 0, 1.0)
    add_page_field(p)

    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(p, 0, 0, 1.0)
    run = p.add_run("Summer Training / Internship Report - Smart Contact Manager")
    set_font(run, size=8.5, color=(100, 100, 100))


def build_report():
    document = Document()
    configure_document(document)
    toc = [
        ("Declaration", "ii"),
        ("Certificate", "iii"),
        ("Acknowledgement", "iv"),
        ("Table of Contents", "v"),
        ("CHAPTER 1: INTRODUCTION OF ORGANIZATION", "6"),
        ("1.1 About the Training / Internship Programme", "6"),
        ("1.2 About the Smart Contact Manager", "6"),
        ("CHAPTER 2: SUMMER TRAINING COURSE / INTERNSHIP CONTENT DETAIL", "7-8"),
        ("2.1 Development Schedule", "7"),
        ("2.2 Assessment Components", "8"),
        ("CHAPTER 3: SUMMER TRAINING / INTERNSHIP PROJECT DETAIL", "9-13"),
        ("3.1 Problem Statement", "9"),
        ("3.2 Project Outcomes", "9"),
        ("3.3 System Architecture and Processing Workflow", "10-11"),
        ("3.4 Technologies Used", "11"),
        ("3.5 Module-wise Breakdown", "12"),
        ("3.6 Verification and Testing", "12"),
        ("3.7 Learning Outcomes", "13"),
        ("CHAPTER 4: SOURCE CODE AND SYSTEM SNAPSHOTS", "14-17"),
        ("4.1 Key Implementation Snippets", "14-15"),
        ("4.2 System Snapshots", "16"),
        ("4.3 Interface Functions Observed in the Codebase", "17"),
        ("4.4 Limitations of the Project", "17"),
        ("CHAPTER 5: CONCLUSION AND FUTURE ENHANCEMENTS", "18-19"),
        ("CHAPTER 6: BIBLIOGRAPHY", "20"),
    ]
    add_cover(document)
    add_declaration(document)
    add_certificate(document)
    add_acknowledgement(document)
    add_toc(document, toc)
    add_chapter_one(document)
    add_chapter_two(document)
    add_chapter_three(document)
    add_chapter_four(document)
    add_chapter_five(document)
    add_chapter_six(document)
    document.core_properties.title = "Smart Contact Manager Internship Report"
    document.core_properties.author = AUTHOR
    document.core_properties.subject = "Summer training / internship project report"
    document.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build_report()
