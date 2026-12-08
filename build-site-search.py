"""Regenerate the storefront search index from its published page templates."""
import json
from pathlib import Path

from lxml import html


DIST = Path(__file__).resolve().parent / "src" / "site"
EXCLUDED = {"crm", "member", "order-confirmation", "search", "shop/sample"}
ALIASES = {
    "/": ["Anne Kokke", "หน้าแรก home"],
    "/stores/": ["สาขา หน้าร้าน แผนที่ store locator branches", "บางนา Bangna พัทยา Pattaya ศรีราชา Sriracha อุบล Ubon อโศก Asok"],
    "/product-care/": ["วิธีดูแลสินค้า การทำความสะอาด รอยเปื้อน product care cleaning"],
    "/returns/": ["คืนสินค้า เปลี่ยนสินค้า ค่าส่ง ค่าจัดส่ง shipping delivery returns exchanges"],
    "/reviews/": ["รีวิวจากลูกค้า ลูกค้าที่น่ารักของเรา customer reviews testimonials"],
    "/register/": ["สมัครสมาชิก สิทธิพิเศษสมาชิก ส่วนลดเดือนเกิด ลด 10% register membership birthday discount"],
    "/checkout/": ["ชำระเงิน ค่าส่ง ePacket Teleport checkout payment"],
    "/checkout-login/": ["เข้าสู่ระบบ สั่งซื้อแบบไม่สมัครสมาชิก sign in guest checkout"],
    "/contact/": ["โทรศัพท์ แชท line contact customer service"],
    "/shop/": ["สินค้า เลือกซื้อ แคตตาล็อก shop catalog"],
    "/women/": ["ผู้หญิง women womens"],
    "/men/": ["ผู้ชาย men mens"],
}


def clean(value):
    return " ".join(value.split())


def contents(element):
    return clean(" ".join(element.itertext()))


def unique(values):
    return list(dict.fromkeys(value for value in values if value))


def build():
    dictionaries = json.loads((DIST / "translations.json").read_text())
    care = (DIST / "product-care/en.js").read_text()
    dictionaries["en"].update(json.loads(care[care.index("{"):care.rindex("}") + 1]))

    def bilingual(values):
        values = list(values)
        return unique([*values, *(dictionary.get(value) for value in values for dictionary in dictionaries.values())])

    index = []
    for file in sorted(DIST.rglob("index.html")):
        directory = file.parent.relative_to(DIST).as_posix()
        if directory in EXCLUDED or directory.startswith(("client/", "server/")):
            continue
        path = "/" if directory == "." else f"/{directory}/"
        document = html.fromstring(file.read_text())
        main = document.xpath("//main")
        if not main:
            continue
        main = main[0]
        for element in main.xpath(".//script | .//style | .//template | .//noscript | .//*[@hidden]"):
            if element.getparent() is not None:
                element.drop_tree()
        headings = unique(contents(element) for element in main.xpath(".//h1 | .//h2 | .//h3 | .//h4 | .//summary"))
        page_title = document.findtext(".//title", default="").split(" — Anne Kokke")[0].strip()
        title = "Anne Kokke" if path == "/" else next(iter(headings), page_title)
        if not title:
            continue
        if document.xpath("//body[@data-product]"):
            for detail in main.xpath(".//details[summary]"):
                if "DELIVERY" in contents(detail.find("summary")).upper():
                    detail.drop_tree()
            for price in main.xpath(".//*[contains(concat(' ',normalize-space(@class),' '),' price ')]"):
                price.drop_tree()
            attributes = []
        else:
            attributes = main.xpath(".//@alt | .//@data-th | .//@data-en")
        bodies = [contents(element) for element in main.xpath(".//p | .//li | .//figcaption | .//dd | .//td")]
        content = unique([*bodies, *(clean(value) for value in attributes)])
        terms = unique([*headings, page_title, *ALIASES.get(path, [])])
        index.append([path, title, bilingual(terms), bilingual(content), contents(main)])
    return sorted(index)


if __name__ == "__main__":
    (DIST / "site-search-index.json").write_text(
        json.dumps(build(), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8"
    )
