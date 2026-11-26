import { expect, test } from "@playwright/test";

test("Básica permite crear y consultar menú manual, recordatorio y bioquímica", async ({ page }) => {
  const stamp = Date.now();
  await page.goto("/login");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await page.locator('[name="name"]').fill("Profesional de prueba");
  await page.locator('[name="email"]').fill(`basic-${stamp}@example.test`);
  await page.locator('[name="password"]').fill("Password123!");
  await page.getByRole("button", { name: /^Crear cuenta/ }).click();
  await expect(page).toHaveURL(/dashboard$/);
  await page.goto("/pacientes/nuevo");
  await page.getByLabel("Nombres *").fill("Paciente");
  await page.getByLabel("Apellidos *").fill("De prueba");
  await page.getByRole("button", { name: "Registrar paciente" }).click();
  await expect(page).not.toHaveURL(/nuevo$/);

  await page.goto("/membresia");
  const basic = page.locator("article").filter({has: page.getByRole("heading",{name:"Básica",exact:true})});
  await expect(basic.getByText("Análisis bioquímicos")).toBeVisible();
  await expect(page.getByText("1 usados · 49 disponibles")).toBeVisible();

  await page.goto("/clinica");
  await page.getByRole("button", { name: "Nueva consulta" }).click();
  await page.getByLabel("Título *").fill("Consulta básica de prueba");
  await page.getByLabel("Paciente *").selectOption({label:"Paciente De prueba"});
  await page.getByLabel("Antecedentes", { exact: true }).fill("Antecedente de ejemplo");
  await page.getByLabel("Medicamentos", { exact: true }).fill("Registro de ejemplo");
  await page.getByLabel("Suplementos", { exact: true }).fill("Sin suplementos declarados");
  await page.getByRole("button", { name: "Guardar", exact: true }).click();
  await page.getByRole("button", { name: "Ver ficha" }).click();
  await expect(page.getByText("Antecedente de ejemplo")).toBeVisible();
  await expect(page.getByText("Sin suplementos declarados")).toBeVisible();

  await page.goto("/planes");
  await page.getByRole("button",{name:"Crear plan manual"}).click();
  await expect(page.getByRole("button",{name:"Generar plan",exact:true})).toHaveCount(0);
  await page.getByLabel("Paciente *").selectOption({label:"Paciente De prueba"});
  await page.getByText("Registrar un alimento en el catálogo").click();
  await page.getByLabel("Nombre del alimento").fill("Avena de prueba");
  await page.getByRole("button",{name:"Guardar alimento"}).click();
  await page.getByRole("combobox",{name:/^Alimento/}).selectOption({label:"Avena de prueba"});
  await page.getByLabel("Comida",{exact:true}).fill("Almuerzo");
  await page.getByLabel("Cantidad (g)").fill("80");
  await page.getByLabel("Recomendaciones para las comidas").fill("Preparación de ejemplo");
  await page.getByRole("button",{name:"Guardar menú"}).click();
  await page.getByRole("button",{name:"Ver menú"}).click();
  await expect(page.getByText("Avena de prueba · 80 g")).toBeVisible();
  await expect(page.getByText("Preparación de ejemplo")).toBeVisible();

  await page.goto("/nutricion");
  await page.getByRole("button",{name:"Nueva evaluación"}).click();
  await page.getByLabel("Título *").fill("Recordatorio de prueba");
  await page.getByLabel("Paciente *").selectOption({label:"Paciente De prueba"});
  await page.getByRole("combobox",{name:/^Tipo/}).selectOption("recall_24h");
  await page.getByLabel("Comida",{exact:true}).fill("Almuerzo");
  await page.getByRole("combobox",{name:/^Alimento/}).selectOption({label:"Avena de prueba"});
  await page.getByLabel("Cantidad (g)").fill("75");
  await page.getByRole("button",{name:"Guardar",exact:true}).click();
  await page.getByRole("button",{name:"Ver ficha"}).click();
  await expect(page.getByText("Avena de prueba · 75 g")).toBeVisible();

  await page.goto("/mediciones");
  await page.getByRole("button",{name:"Nueva medición"}).click();
  await page.getByLabel("Paciente *").selectOption({label:"Paciente De prueba"});
  await page.getByLabel("Parámetro",{exact:true}).fill("Prueba de laboratorio");
  await page.getByLabel("Resultado",{exact:true}).fill("4");
  await page.getByLabel("Unidad del resultado").fill("mg/L");
  await page.getByRole("button",{name:"Guardar medición"}).click();
  await page.getByLabel("Paciente para filtrar y graficar").selectOption({label:"Paciente De prueba"});
  await expect(page.getByText("Prueba de laboratorio · 4 mg/L")).toBeVisible();
});
