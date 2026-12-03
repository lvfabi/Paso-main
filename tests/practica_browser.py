"""Pruebas opcionales de la interfaz con Chromium y archivos locales en un origen de prueba."""

import mimetypes
import os
import shutil
import unittest
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
ORIGIN = "http://paso.test"


class PracticeBrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.driver = sync_playwright().start()
        cls.browser = cls.driver.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.driver.stop()

    def setUp(self):
        self.page = self.browser.new_page(viewport={"width": 360, "height": 640})
        self.page.set_default_timeout(5000)
        self.requests = []
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.route("**/*", self.serve_asset)
        self.page.goto(ORIGIN)

    def tearDown(self):
        self.page.close()
        self.assertEqual(self.errors, [])

    def serve_asset(self, route):
        url = urlsplit(route.request.url)
        self.requests.append(url.path)
        path = (FRONTEND / (url.path.lstrip("/") or "index.html")).resolve()
        if url.hostname != "paso.test" or not path.is_relative_to(FRONTEND) or not path.is_file():
            self.errors.append("Recurso inesperado: " + route.request.url)
            route.abort()
            return
        route.fulfill(path=str(path), content_type=mimetypes.guess_type(path.name)[0] or "application/octet-stream")

    def button(self, name):
        return self.page.get_by_role("button", name=name, exact=True)

    def open_documents(self):
        self.button("Practicar certificados").click()
        self.button("Iniciar solicitud").click()
        self.page.get_by_label("Código de práctica (4 números)", exact=True).fill("4261")
        self.button("Verificar código").click()

    def no_horizontal_scroll(self):
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= innerWidth"))

    def in_view(self, locator):
        box = locator.bounding_box()
        self.assertIsNotNone(box)
        self.assertGreaterEqual(box["y"], -1)
        self.assertLessEqual(box["y"] + box["height"], self.page.viewport_size["height"] + 1)

    def test_household_receipt_and_map(self):
        for width in (320, 360, 1280):
            self.page.set_viewport_size({"width": width, "height": 800})
            self.no_horizontal_scroll()
            cards = self.page.locator(".service-card")
            self.assertEqual(cards.count(), 4)
            if width == 1280:
                boxes = [card.bounding_box() for card in cards.all()]
                self.assertEqual(boxes[0]["y"], boxes[1]["y"])
                self.assertEqual(boxes[2]["y"], boxes[3]["y"])

        self.activate("Practicar pago de luz")
        self.activate("Pago en línea")
        self.page.get_by_label("Número de cliente", exact=True).fill("1234567")
        self.page.get_by_role("checkbox", name="Completar validación de seguridad de práctica").check()
        self.activate("Consultar cuenta")
        self.activate("Continuar al pago")
        self.page.get_by_role("radio", name="Pago con tarjeta (simulado)").check()
        self.activate("Revisar pago")
        self.activate("Confirmar pago simulado")
        with self.page.expect_download() as downloading:
            self.activate("Descargar documento de práctica")
        download = downloading.value
        self.assertEqual(download.suggested_filename, "pago-simulado-PASO-0001.txt")
        receipt = download.path().read_text(encoding="utf-8")
        for text in ("SIN VALIDEZ", "Número de operación: PASO-0001", "Noviembre de 2026", "1234567", "$24.500", "Sin cobro real"):
            self.assertIn(text, receipt)

    def test_sidebar_drawer(self):
        self.page.set_viewport_size({"width": 1280, "height": 720})
        self.page.reload()
        navigation = self.page.locator("#side-navigation")
        toggle = self.page.locator("#sidebar-toggle")
        expect(navigation).to_be_visible()
        toggle.click()
        expect(navigation).to_be_hidden()
        expect(toggle).to_have_attribute("aria-expanded", "false")
        toggle.click()
        expect(navigation).to_be_visible()
        self.button("Practicar pago de luz").click()
        expect(navigation).to_be_hidden()
        work = self.page.locator(".practice-workspace")
        before = work.bounding_box()
        self.assertAlmostEqual(self.page.locator(".title-navigation").bounding_box()["y"],
                               self.page.locator(".page-head .kicker").bounding_box()["y"], delta=24)
        toggle.click()
        expect(self.page.locator("#navigation-drawer")).to_be_visible()
        expect(navigation).to_be_visible()
        after = work.bounding_box()
        self.assertEqual(before["width"], after["width"])
        self.assertEqual(before["x"], after["x"])
        self.page.keyboard.press("Escape")
        expect(self.page.locator("#navigation-drawer")).to_be_hidden()
        expect(toggle).to_be_focused()
        self.button("Pago en línea").click()
        self.page.locator("#campo-cliente").fill("123")
        toggle.click()
        self.page.locator("#side-navigation [data-nav='home']").click()
        expect(self.page.locator("#navigation-drawer")).to_be_hidden()
        expect(navigation).to_be_visible()
        self.button("Practicar pago de luz").click()
        expect(self.page.locator("#campo-cliente")).to_have_value("123")
        expect(navigation).to_be_hidden()
        self.page.locator("#larger").click()
        self.no_horizontal_scroll()
        self.page.locator("#campo-cliente").scroll_into_view_if_needed()
        expect(self.page.locator("#campo-cliente")).to_be_visible()

    def test_laptop_missions_fit(self):
        for width, height in [(1280, 720), (1366, 768)]:
            for mission in ("hogar", "certificados"):
                with self.subTest(width=width, mission=mission):
                    self.page.set_viewport_size({"width": width, "height": height})
                    self.page.reload()
                    def fits():
                        self.no_horizontal_scroll()
                        if mission != "hogar":
                            self.assertLessEqual(self.page.evaluate("document.documentElement.scrollHeight"), height)
                    fits()
                    self.button("Practicar pago de luz" if mission == "hogar" else "Practicar certificados").click()
                    for level in (1, 2, 3):
                        home = mission == "hogar"
                        apply = level == 3
                        if home:
                            self.button("Pago en línea").click()
                            self.page.locator("#campo-cliente").fill("2345678" if apply else "1234567")
                            self.page.get_by_role("checkbox", name="Completar validación de seguridad de práctica").check()
                            self.button("Consultar cuenta").click()
                            fits()
                            self.button("Continuar al pago").click()
                            self.page.get_by_role("radio", name="Pago con tarjeta (simulado)").check()
                            self.button("Revisar pago").click()
                            fits()
                            self.button("Confirmar pago simulado").click()
                            expect(self.page.locator(".receipt")).to_contain_text("Número de operación")
                            self.button("Terminar práctica").click()
                            if level < 3:
                                self.button("Continuar al Nivel " + str(level + 1)).click()
                            continue
                        if level > 1:
                            self.button("Certificados").click()
                        else:
                            fits()
                        self.button("Iniciar solicitud").click()
                        fits()
                        code = "7394" if apply else "4261"
                        self.page.locator("#campo-codigo").fill(code)
                        self.button("Verificar código").click()
                        fits()
                        target = "Certificado de asistencia" if apply else "Certificado de participación"
                        self.button(target).click()
                        fields = [
                            ("nombre", "Persona Muestra" if apply else "Persona Demo"),
                            ("documento", "DEMO-2403" if apply else "DEMO-2401"),
                            ("correo", "practica03@example.com" if apply else "practica01@example.com"),
                        ]
                        for index, (field, value) in enumerate(fields):
                            fits()
                            if index == 1:
                                for hint in ("Dame una pista", "Otra pista", "Otra pista"):
                                    self.button(hint).click()
                                    fits()
                            self.page.locator("#campo-" + field).fill(value)
                            self.button("Comprobar información" if index == 2 else "Siguiente dato").click()
                        fits()
                        self.button("Confirmar y enviar solicitud").click()
                        fits()
                        self.button("Continuar a la pregunta").click()
                        fits()
                        self.button("Hay una confirmación y un número").click()
                        fits()
                        expect(self.page.locator(".result-guide .cl-art")).to_be_visible()
                        if level == 1:
                            panel = self.page.locator(".result-card").bounding_box()
                            for selector in (".points-award", ".result-card > button.primary"):
                                control = self.page.locator(selector).bounding_box()
                                self.assertLess(control["width"], panel["width"])
                                self.assertAlmostEqual(control["x"] + control["width"] / 2,
                                                       panel["x"] + panel["width"] / 2, delta=2)
                        if level < 3:
                            self.button("Continuar al Nivel " + str(level + 1)).click()
                    self.button("← Volver al inicio").click()
                    fits()

    def test_document_and_form_fit(self):
        for width, height in [(320, 640), (360, 640), (1280, 800), (1527, 859)]:
            with self.subTest(width=width):
                self.page.set_viewport_size({"width": width, "height": height})
                self.page.reload()
                self.open_documents()
                self.assertLessEqual(self.page.evaluate("document.documentElement.scrollHeight"), height + 1)
                self.in_view(self.button("Certificado de inscripción"))
                self.no_horizontal_scroll()
                self.button("Certificado de participación").click()
                for name, value, action in [
                    ("Nombre", "Persona Demo", "Siguiente dato"),
                    ("Documento", "DEMO-2401", "Siguiente dato"),
                    ("Correo de práctica", "practica01@example.com", "Comprobar información"),
                ]:
                    self.assertLessEqual(self.page.evaluate("document.documentElement.scrollHeight"), height + 1)
                    self.in_view(self.page.locator(".sheet-current:visible, .field-reference:visible"))
                    self.in_view(self.button(action))
                    self.no_horizontal_scroll()
                    self.assertEqual(self.page.locator(".task-form input").count(), 1)
                    self.page.get_by_label(name, exact=True).fill(value)
                    self.button(action).click()
                expect(self.page.locator("h1")).to_have_text("Revisión de la solicitud")

    def test_three_columns_and_help_bar(self):
        self.page.set_viewport_size({"width": 1280, "height": 714})
        self.open_documents()
        self.button("Certificado de participación").click()
        sheet = self.page.locator(".practice-sheet")
        work = self.page.locator(".work-panel")
        guide = self.page.locator(".practice-guide")
        columns = [panel.bounding_box() for panel in (sheet, work, guide)]
        for left, right in zip(columns, columns[1:]):
            self.assertLess(left["x"] + left["width"], right["x"])
            self.assertAlmostEqual(left["y"], right["y"], delta=2)
        self.in_view(self.button("Ocultar ayuda"))
        self.page.get_by_label("Nombre", exact=True).fill("Persona")
        self.activate("Ocultar ayuda")
        expect(guide).to_be_hidden()
        expect(self.button("Mostrar a Clara")).to_be_focused()
        self.activate("Mostrar a Clara")
        self.activate("Dame una pista")
        expect(guide).to_be_visible()
        expect(guide.locator(".guide-feedback")).to_contain_text("Copie este dato")
        self.activate("Otra pista")
        expect(guide.locator(".guide-feedback")).to_contain_text("Persona Demo")
        expect(self.button("Otra pista")).to_be_focused()
        expect(self.page.get_by_label("Nombre", exact=True)).to_have_value("Persona")
        self.page.get_by_label("Nombre", exact=True).focus()
        self.page.set_viewport_size({"width": 360, "height": 640})
        expect(sheet).to_be_hidden()
        self.in_view(self.page.locator(".field-reference"))
        self.no_horizontal_scroll()

    def test_guide_audio_motion_and_return(self):
        self.page.set_viewport_size({"width": 1280, "height": 800})
        self.button("Practicar certificados").click()
        expect(self.page.locator(".practice-sheet")).to_be_visible()
        self.in_view(self.button("Ocultar ayuda"))
        head = self.page.locator(".cl-avatar-head")
        animation = "el => getComputedStyle(el).animationName"
        self.assertEqual(head.evaluate(animation), "clara-saludo")
        self.button("Iniciar solicitud").click()
        self.assertEqual(head.evaluate(animation), "clara-asiente")
        self.page.get_by_label("Código de práctica (4 números)", exact=True).fill("4261")
        self.button("Verificar código").click()
        self.page.set_viewport_size({"width": 360, "height": 640})
        self.assertFalse(any(p.endswith(".mp3") for p in self.requests))
        self.button("Necesito ayuda con este paso").click()
        expect(self.page.locator(".work-panel")).to_be_hidden()
        self.button("Dame una pista").click()
        self.button("Otra pista").click()
        self.button("Escuchar a Clara").click()
        guide = self.page.locator(".is-speaking")
        expect(guide).to_be_visible()
        self.assertIn("/audio/documento-participacion-2.mp3", self.requests)
        self.assertIn("Certificado de participación", guide.locator(".guide-feedback").inner_text())
        mouth = self.page.locator(".cl-mouth")
        animation = "el => getComputedStyle(el).animationName"
        self.assertEqual(mouth.evaluate(animation), "clara-boca")
        self.page.emulate_media(reduced_motion="reduce")
        self.assertEqual(mouth.evaluate(animation), "none")
        self.button("Detener voz").click()
        expect(guide).to_have_count(0)
        self.activate("Escuchar a Clara")
        expect(guide).to_be_visible()
        expect(self.button("Escuchar a Clara")).to_be_visible(timeout=8000)
        expect(guide).to_have_count(0)
        self.button("Escuchar a Clara").click()
        expect(guide).to_be_visible()
        self.button("Otra pista").click()
        self.button("Escuchar a Clara").click()
        expect(guide).to_be_visible()
        self.assertIn("/audio/documento-participacion-3.mp3", self.requests)
        self.page.locator("#office-menu summary").click()
        self.button("Sin movimiento").click()
        self.button("Ocultar a Clara").click()
        self.page.locator("#office-menu summary").click()
        expect(self.page.locator(".cl-art")).to_be_hidden()
        expect(self.page.locator(".guide-feedback")).to_be_visible()
        self.button("Ocultar ayuda y volver al trámite").click()
        expect(guide).to_have_count(0)
        expect(self.page.locator(".work-panel")).to_be_visible()
        expect(self.page.locator(".practice-guide")).to_be_hidden()

    def test_enlarged_text_and_contrast(self):
        self.page.set_viewport_size({"width": 320, "height": 640})
        self.open_documents()
        for _ in range(4):
            self.button("Aumentar tamaño del texto").click()
        self.button("Contraste").click()
        self.assertEqual(self.page.locator("html").evaluate("el => getComputedStyle(el).fontSize"), "40px")
        self.no_horizontal_scroll()
        self.button("Certificado de participación").click()
        self.page.get_by_label("Nombre", exact=True).fill("Persona Demo")
        self.button("Siguiente dato").click()
        self.page.get_by_label("Documento", exact=True).fill("DEMO-2401")
        self.button("Siguiente dato").click()
        self.no_horizontal_scroll()
        self.button("Necesito ayuda con este paso").click()
        self.button("Dame una pista").click()
        self.no_horizontal_scroll()
        self.button("Ocultar ayuda y volver al trámite").click()
        self.page.get_by_label("Correo de práctica", exact=True).fill("practica01@example.com")
        self.button("Comprobar información").click()
        expect(self.page.locator("h1")).to_have_text("Revisión de la solicitud")

    def tab_to(self, locator):
        self.assertEqual(locator.count(), 1)
        for _ in range(75):
            if locator.evaluate("el => el === document.activeElement"):
                return
            self.page.keyboard.press("Tab")
        self.fail("El control no recibió el foco con Tab")

    def activate(self, name):
        self.tab_to(self.button(name))
        self.page.keyboard.press("Enter")

    def enter_data(self, label, value):
        self.tab_to(self.page.get_by_label(label, exact=True))
        self.page.keyboard.press("ControlOrMeta+a")
        self.page.keyboard.insert_text(value)
        self.page.keyboard.press("Enter")

    def test_three_levels_by_keyboard(self):
        self.activate("Practicar certificados")
        for level in (1, 2, 3):
            if level > 1:
                self.activate("Certificados")
            self.activate("Iniciar solicitud")
            self.enter_data("Código de práctica (4 números)", "7394" if level == 3 else "4261")
            self.activate("Certificado de asistencia" if level == 3 else "Certificado de participación")
            self.enter_data("Nombre", "Persona Muestra" if level == 3 else "Persona Demo")
            self.enter_data("Documento", "DEMO-2403" if level == 3 else "DEMO-2401")
            if level == 2:
                self.tab_to(self.page.get_by_label("Correo de práctica", exact=True))
                self.page.keyboard.press("Enter")
                expect(self.page.locator('[aria-invalid="true"]')).to_be_focused()
            self.enter_data("Correo de práctica", "practica03@example.com" if level == 3 else "practica01@example.com")
            self.activate("Confirmar y enviar solicitud")
            if level == 3:
                self.activate("Descargar boletín")
                expect(self.page.locator("#aviso-boletin")).to_contain_text("folio")
                expect(self.button("Descargar boletín")).to_be_focused()
                with self.page.expect_download() as result:
                    self.activate("Descargar documento de práctica")
                self.assertIn("DOCUMENTO DE PRÁCTICA · SIN VALIDEZ", result.value.path().read_text(encoding="utf-8"))
            self.activate("Continuar a la pregunta")
            self.activate("Hay una confirmación y un número")
            if level < 3:
                self.activate(f"Continuar al Nivel {level + 1}")
        self.activate("Ver resumen de la sesión")
        self.assertIn("Resultado del Nivel 3: Completado", self.page.locator("textarea").input_value())
        self.page.once("dialog", lambda dialog: dialog.accept())
        self.activate("Empezar de nuevo")
        expect(self.page.locator("h1")).to_have_text("Vamos paso a paso")


if __name__ == "__main__":
    unittest.main()
