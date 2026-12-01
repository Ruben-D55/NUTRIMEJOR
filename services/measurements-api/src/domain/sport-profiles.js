// Site names only; this registry does not replace the ISAK measurement manual.
// Levels 2 and 3 use the same full profile. Level 3 denotes instructor accreditation.
export const profileSource = "https://www.isak.global/FormationSystem/AccreditationScheme";
const groups = [
  ["basic","kg",[["body_mass","Masa corporal"]]],
  ["basic","cm",[["stature","Talla"],["sitting_height","Talla sentado"],["arm_span","Envergadura"]]],
  ["skinfold","mm",[["triceps","Tríceps"],["subscapular","Subescapular"],["biceps","Bíceps"],["iliac_crest","Cresta ilíaca"],["supraspinale","Supraespinal"],["abdominal","Abdominal"],["front_thigh","Muslo anterior"],["medial_calf","Pierna medial"]]],
  ["circumference","cm",[["arm_relaxed","Brazo relajado"],["arm_flexed","Brazo flexionado y contraído"],["waist","Cintura"],["gluteal","Caderas"],["mid_thigh","Muslo medio"],["calf","Pierna"]]],
  ["diameter","cm",[["humerus","Húmero"],["bistyloid","Biestiloideo"],["femur","Fémur"]]],
];
const additional = [
  ["circumference","cm",[["head","Cabeza"],["neck","Cuello"],["forearm","Antebrazo"],["wrist","Muñeca"],["chest","Tórax"],["thigh_proximal","Muslo proximal"],["ankle","Tobillo"]]],
  ["length","cm",[["acromiale_radiale","Acromiale–radiale"],["radiale_stylion","Radiale–stylion"],["midstylion_dactylion","Midstylion–dactylion"],["iliospinale_height","Altura iliospinale"],["trochanterion_height","Altura trochanterion"],["trochanterion_tibiale","Trochanterion–tibiale laterale"],["tibiale_laterale_height","Altura tibiale laterale"],["tibiale_mediale_sphyrion","Tibiale mediale–sphyrion tibiale"],["foot_length","Longitud del pie"]]],
  ["diameter","cm",[["biacromial","Biacromial"],["biiliocristal","Biiliocrestal"],["transverse_chest","Tórax transverso"],["ap_chest","Tórax anteroposterior"],["ap_abdominal","Abdomen anteroposterior"],["bimalleolar","Bimaleolar"]]],
];
const midlineSites=new Set(["head","neck","chest","waist","gluteal","biacromial","biiliocristal","transverse_chest","ap_chest","ap_abdominal"]);
const flatten = items => items.flatMap(([category,unit,sites])=>sites.map(([code,label])=>({category,unit,code,label,side:category==="basic"||midlineSites.has(code)?"midline":"right"})));
export const restrictedSites = flatten(groups);
export const fullSites = [...restrictedSites,...flatten(additional)];
export const sportProfiles = [1,2,3].map(level=>({code:`ISAK_${level}`,version:"2026.1",label:level===1?"ISAK 1 · perfil restringido":`ISAK ${level} · perfil completo${level===3?" · instructor":""}`,source:profileSource,sites:level===1?restrictedSites:fullSites}));
