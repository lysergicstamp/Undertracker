# -*- coding: utf-8 -*-
"""Render the UNDERTRACKER project flowchart as a PNG."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1600, 2280
BG = (9, 9, 9)
CARD = (20, 20, 24)
CARD_ALT = (28, 18, 22)
LINE = (181, 42, 58)
TEXT = (242, 242, 242)
MUTED = (168, 168, 174)
DIM = (90, 90, 98)
YES = (214, 232, 214)
NO = (232, 196, 196)

font_title = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 42)
font_sub = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 22)
font_box = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 22)
font_box_b = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 22)
font_small = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 18)
font_tiny = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 16)
font_head = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 20)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)


def text_size(text, font):
    box = d.textbbox((0, 0), text, font=font)
    return box[2] - box[0], box[3] - box[1]


def center_text(cx, cy, text, font, fill=TEXT):
    tw, th = text_size(text, font)
    d.text((cx - tw / 2, cy - th / 2 - 2), text, font=font, fill=fill)


def round_rect(x, y, w, h, fill, outline=LINE, radius=16, width=2):
    d.rounded_rectangle((x, y, x + w, y + h), radius=radius, fill=fill, outline=outline, width=width)


def box(x, y, w, h, lines, fill=CARD, bold=False, font=None):
    round_rect(x, y, w, h, fill)
    f = font or (font_box_b if bold else font_box)
    total_h = sum(text_size(line, f)[1] + 4 for line in lines) - 4
    cy = y + (h - total_h) / 2
    for line in lines:
        tw, th = text_size(line, f)
        d.text((x + (w - tw) / 2, cy), line, font=f, fill=TEXT)
        cy += th + 4
    return (x + w / 2, y, x + w / 2, y + h)


def diamond(cx, cy, w, h, lines):
    pts = [(cx, cy - h / 2), (cx + w / 2, cy), (cx, cy + h / 2), (cx - w / 2, cy)]
    d.polygon(pts, fill=(32, 16, 20), outline=LINE)
    d.line(pts + [pts[0]], fill=LINE, width=2)
    f = font_small
    total_h = sum(text_size(line, f)[1] + 2 for line in lines) - 2
    ty = cy - total_h / 2
    for line in lines:
        tw, th = text_size(line, f)
        d.text((cx - tw / 2, ty), line, font=f, fill=TEXT)
        ty += th + 2
    return (cx, cy - h / 2, cx, cy + h / 2, cx - w / 2, cx + w / 2)


def arrow(x1, y1, x2, y2, color=LINE):
    d.line((x1, y1, x2, y2), fill=color, width=3)
    # arrow head
    if abs(y2 - y1) >= abs(x2 - x1):
        sign = 1 if y2 > y1 else -1
        d.polygon([(x2, y2), (x2 - 7, y2 - 12 * sign), (x2 + 7, y2 - 12 * sign)], fill=color)
    else:
        sign = 1 if x2 > x1 else -1
        d.polygon([(x2, y2), (x2 - 12 * sign, y2 - 7), (x2 - 12 * sign, y2 + 7)], fill=color)


def label(x, y, text, fill=MUTED):
    d.text((x, y), text, font=font_tiny, fill=fill)


# Title
center_text(W / 2, 58, "UNDERTRACKER", font_title)
center_text(W / 2, 108, "Как устроен проект", font_sub, MUTED)

# Start
box(560, 150, 480, 64, ["Сайт открыт на localhost:3000"], bold=True)
arrow(800, 214, 800, 268)

# Decision
diamond(800, 360, 340, 150, ["Какой адрес", "открыли?"])
label(618, 300, "старт", DIM)

# Branch labels
label(250, 430, "публичные страницы", MUTED)
label(1088, 430, "/admin  и  /api/admin", MUTED)

# Lines from diamond to columns
arrow(630, 360, 400, 360)
arrow(400, 360, 400, 500)
arrow(970, 360, 1200, 360)
arrow(1200, 360, 1200, 500)

# Column panels
d.rounded_rectangle((70, 470, 730, 1680), radius=22, outline=(50, 50, 56), width=2)
d.rounded_rectangle((870, 470, 1530, 1680), radius=22, outline=(50, 50, 56), width=2)
center_text(400, 508, "ГОСТЬ", font_head, LINE)
center_text(1200, 508, "РЕДАКТОР", font_head, LINE)

# Guest column
box(120, 540, 560, 78, ["Главная, артист, релизы,", "жанры и поиск"])
arrow(400, 618, 400, 660)
box(120, 660, 560, 78, ["Запрос к API чтения:", "артисты, релизы, поиск"])
arrow(400, 738, 400, 790)
diamond(400, 880, 300, 140, ["Запись", "опубликована?"])
arrow(250, 880, 160, 880)
arrow(160, 880, 160, 1040)
arrow(550, 880, 640, 880)
arrow(640, 880, 640, 1040)
label(168, 900, "нет", NO)
label(560, 900, "да", YES)
box(90, 1040, 250, 90, ["На сайте", "скрыта"], fill=(36, 22, 24))
box(500, 1040, 210, 110, ["Карточка, страница,", "треки и ссылки", "на площадки"], fill=(22, 32, 26))

# Editor column
diamond(1200, 640, 320, 140, ["Есть cookie", "и роль ADMIN?"])
arrow(1040, 640, 980, 640)
arrow(980, 640, 980, 820)
label(990, 660, "нет", NO)
box(900, 820, 220, 78, ["Страница входа", "email и пароль"])
arrow(1010, 898, 1010, 940)
diamond(1010, 1030, 250, 130, ["Пароль", "верный?"])
arrow(885, 1030, 930, 1120)
label(900, 1060, "нет", NO)
box(900, 1160, 180, 64, ["Ошибка входа"], fill=(36, 22, 24))
arrow(1135, 1030, 1320, 1030)
arrow(1320, 1030, 1320, 1160)
label(1160, 1000, "да", YES)
box(1180, 1160, 300, 64, ["Выдаётся JWT-cookie"], fill=(22, 32, 26))

arrow(1360, 640, 1450, 640)
arrow(1450, 640, 1450, 1288)
label(1370, 610, "уже вошёл", YES)
arrow(1330, 1224, 1380, 1288)

box(960, 1288, 480, 70, ["Админка: обзор, артисты, релизы, жанры"])
arrow(1200, 1358, 1200, 1400)
box(960, 1400, 480, 64, ["Создать, изменить или удалить"])
arrow(1200, 1464, 1200, 1510)
diamond(1200, 1585, 280, 120, ["Есть", "картинка?"])

# Below panels: image + database
arrow(1060, 1585, 400, 1585)
arrow(400, 1585, 400, 1740)
label(700, 1555, "нет — сразу в базу", MUTED)

arrow(1340, 1585, 1480, 1740)
label(1360, 1660, "да", YES)

box(1180, 1740, 360, 100, ["Проверка файла:", "JPEG, PNG, WebP, GIF, AVIF,", "не больше 5 МБ"])
arrow(1360, 1840, 1360, 1888)
box(1140, 1888, 440, 90, ["Сейчас: таблица MediaAsset.", "Если включён S3 — в хранилище.", "Ссылка /api/media/id"])

arrow(400, 1740, 400, 2040)
arrow(1140, 1933, 620, 2040)

box(280, 2040, 1040, 78, ["SQLite через Prisma: жанры, артисты, релизы,", "треки, кредиты, соцсети и музыкальные площадки"], bold=True)

# footer note
center_text(W / 2, 2200, "Неопубликованные записи в каталог не попадают. Сессия админа — HttpOnly cookie.", font_tiny, DIM)

out1 = r"C:\Users\User\Desktop\UNDERTRACKER-схема.png"
out2 = r"C:\Users\User\Desktop\undertracker\public\brand\undertracker-flowchart.png"
img.save(out1, "PNG")
img.save(out2, "PNG")
print(out1)
print(out2)
