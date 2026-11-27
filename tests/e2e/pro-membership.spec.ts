import { expect, test, type Page } from "@playwright/test";

async function registerPro(page:Page) {
  await page.goto("/login");await page.getByRole("button",{name:"Crear cuenta"}).click();
  await page.locator('[name="name"]').fill("Profesional Pro de prueba");
  await page.locator('[name="email"]').fill(`pro-e2e-${Date.now()}@example.test`);
  await page.locator('[name="password"]').fill("Password123!");
  await page.getByRole("button",{name:/^Crear cuenta/}).click();await expect(page).toHaveURL(/dashboard$/);
  await page.goto("/membresia");
  const pro=page.locator("article").filter({has:page.getByRole("heading",{name:"Pro",exact:true})});
  await expect(pro.getByText("PDF profesional con logo, firma y plantillas de informes")).toBeVisible();
  await pro.getByRole("button").click();
  await page.getByRole("button",{name:"Confirmar cambio",exact:true}).click();
  await expect(pro.getByRole("button",{name:"Plan actual"})).toBeVisible();
  await page.goto("/pacientes/nuevo");await page.getByLabel("Nombres *").fill("Paciente");await page.getByLabel("Apellidos *").fill("Prueba Pro");
  await page.getByRole("button",{name:"Registrar paciente"}).click();await expect(page).not.toHaveURL(/nuevo$/);
}

test("Pro registra antropometría ampliada y compara bioquímica",async({page})=>{
  await registerPro(page);
  for(const [index,value] of [4,6].entries()) {
    await page.goto("/mediciones");await page.getByRole("button",{name:"Nueva medición"}).click();
    await page.getByLabel("Paciente *").selectOption({label:"Paciente Prueba Pro"});
    await page.getByLabel("Fecha y hora *").fill(`2026-11-${index+10}T10:00`);
    await page.getByLabel("Pliegue tricipital (mm)",{exact:true}).fill("12");
    await page.getByLabel("Diámetro humeral (cm)",{exact:true}).fill("6");
    await page.getByLabel("Parámetro",{exact:true}).fill("Parámetro de prueba");await page.getByLabel("Resultado",{exact:true}).fill(String(value));
    await page.getByLabel("Unidad del resultado").fill("mg/L");await page.getByLabel("Referencia inferior").fill("1");await page.getByLabel("Referencia superior").fill("5");
    await page.getByRole("button",{name:"Guardar medición"}).click();await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.getByLabel("Paciente para filtrar y graficar").selectOption({label:"Paciente Prueba Pro"});
  await expect(page.getByText(/Inicial: 4 · Actual: 6/)).toBeVisible();
  await expect(page.getByRole("cell",{name:"Sobre la referencia",exact:true})).toBeVisible();
});

test("Pro conecta biblioteca, fórmula, menú, revisión y lista de compras",async({page})=>{
  test.setTimeout(180000);
  await registerPro(page);await page.goto("/biblioteca");
  await page.getByRole("button",{name:"Nuevo recurso"}).click();
  await page.getByLabel("Nombre *",{exact:true}).fill("Alimento Pro de prueba");
  for(const [name,value] of [["Energía (kcal)","100"],["Carbohidratos (g)","10"],["Proteínas (g)","5"],["Grasas (g)","4"],["Fibra (g)","3"],["Sodio (mg)","20"],["Calcio (mg)","100"]])await page.getByLabel(name,{exact:true}).fill(value);
  await page.getByRole("button",{name:"Guardar recurso"}).click();await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button",{name:"Recetas y preparaciones"}).click();await page.getByRole("button",{name:"Nuevo recurso"}).click();
  await page.getByLabel("Nombre *",{exact:true}).fill("Receta Pro de prueba");await page.getByLabel("Preparación *").fill("Preparación de ejemplo");await page.getByLabel("Porciones *").fill("2");
  await page.getByRole("combobox",{name:/Alimento/}).selectOption({label:"Alimento Pro de prueba"});await page.getByLabel("Gramos",{exact:true}).fill("200");
  await page.getByRole("button",{name:"Guardar recurso"}).click();await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/planes");await page.getByRole("button",{name:"Generar plan",exact:true}).click();
  await page.getByLabel("Paciente *").selectOption({label:"Paciente Prueba Pro"});
  await page.getByLabel("Fórmula energética").selectOption("HARRIS_BENEDICT_1918");await page.getByLabel("Fibra objetivo (g)").fill("20");
  await page.getByRole("checkbox",{name:"Receta Pro de prueba",exact:true}).check();await page.getByLabel("Días",{exact:true}).fill("2");
  await page.getByRole("dialog").getByRole("button",{name:"Generar plan",exact:true}).click();await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button",{name:"Lista de compras",exact:true}).click();await expect(page.getByText(/Alimento Pro de prueba ·/)).toBeVisible();
  const download=page.waitForEvent("download");await page.getByRole("button",{name:"Descargar lista CSV"}).click();expect((await download).suggestedFilename()).toBe("lista-de-compras.csv");
  await page.getByRole("button",{name:"Cerrar ventana"}).click();await page.getByRole("button",{name:"Ver menú"}).click();
  await expect(page.getByRole("heading",{name:"Adecuación · Día 1"})).toBeVisible();
  await page.getByRole("checkbox",{name:/He revisado/}).check();await page.getByRole("button",{name:"Aprobar plan revisado"}).click();await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button",{name:"Publicar",exact:true}).click();await page.getByRole("button",{name:"Publicar",exact:true}).last().click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Pro personaliza el PDF con logo y firma",async({page})=>{
  await registerPro(page);await page.goto("/documentos");
  await page.getByRole("button",{name:"Generar PDF"}).click();
  await page.getByLabel("Paciente *").selectOption({label:"Paciente Prueba Pro"});
  await page.getByLabel("Título *").fill("Informe Pro con firma");
  await page.getByLabel("Diseño del informe").selectOption("minimal");
  await page.getByLabel("Nombre del profesional firmante").fill("Profesional de prueba");
  const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=","base64");
  await page.getByLabel("Logo del consultorio (PNG)").setInputFiles({name:"logo.png",mimeType:"image/png",buffer:png});
  await expect(page.getByAltText("Vista previa del logo")).toBeVisible();
  await page.getByLabel("Firma profesional (PNG)").setInputFiles({name:"firma.png",mimeType:"image/png",buffer:png});
  await expect(page.getByAltText("Vista previa de la firma")).toBeVisible();
  await page.getByRole("button",{name:"Generar documento"}).click();await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(async()=>{
    const response=await page.request.get("/api/platform/documents/generated-documents");
    const documents=await response.json();return documents.find((d:{title:string})=>d.title==="Informe Pro con firma")?.status;
  },{timeout:30000}).toBe("completed");
  await page.reload();await expect(page.getByRole("button",{name:"Descargar"})).toBeVisible();
});
