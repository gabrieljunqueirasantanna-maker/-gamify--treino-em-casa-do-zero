// Metadados dos perfis vocais FOSS dual-engine (zero distorção por pitch-shift):
// - Português (pt-BR): modelos nativos brasileiros Piper VITS (cadu, jeff, faber, dii, edresson, helena).
// - Inglês (en-US): blends nativos Kokoro-82M v1.0 (Apache 2.0).

export const METADADOS_VOZES = {
  tico: {
    engine: 'Piper VITS pt_BR (cadu) + Kokoro-82M en-US',
    enginePt: 'Piper VITS pt_BR (CC0)',
    ptModelo: 'pt_BR-cadu-medium',
    ptPitchHz: 131,
    ptLengthScale: 1.03,
    engineEn: 'Kokoro-82M v1.0 (Apache 2.0)',
    enBlend: 'bm_lewis(0.45)+am_onyx(0.40)+am_michael(0.15)',
    enSpeed: 0.95,
    descPt: 'Barítono brasileiro grave, natural e acolhedor — sem distorção (Tico)',
    descEn: 'Deep, warm, cozy gentle-giant (Tico)',
  },
  kaito: {
    engine: 'Piper VITS pt_BR (jeff) + Kokoro-82M en-US',
    enginePt: 'Piper VITS pt_BR (CC0)',
    ptModelo: 'pt_BR-jeff-medium',
    ptPitchHz: 149,
    ptLengthScale: 1.1,
    engineEn: 'Kokoro-82M v1.0 (Apache 2.0)',
    enBlend: 'bm_daniel(0.40)+jm_kumo(0.35)+am_onyx(0.25)',
    enSpeed: 0.89,
    descPt: 'Barítono brasileiro sereno, firme e pausado (Kaito)',
    descEn: 'Calm, deep, measured zen (Kaito)',
  },
  leo: {
    engine: 'Piper VITS pt_BR (faber) + Kokoro-82M en-US',
    enginePt: 'Piper VITS pt_BR (CC0)',
    ptModelo: 'pt_BR-faber-medium',
    ptPitchHz: 161,
    ptLengthScale: 0.91,
    engineEn: 'Kokoro-82M v1.0 (Apache 2.0)',
    enBlend: 'am_puck(0.45)+am_fenrir(0.35)+bm_fable(0.20)',
    enSpeed: 1.05,
    descPt: 'Voz masculina brasileira jovem, clara e expressiva (Léo)',
    descEn: 'Young, bright, sparkling expressive male (Léo)',
  },
  rosa: {
    engine: 'Piper VITS pt_BR (dii) + Kokoro-82M en-US',
    enginePt: 'Piper VITS pt_BR (OpenVoiceOS)',
    ptModelo: 'dii_pt-BR',
    ptPitchHz: 218,
    ptLengthScale: 1.08,
    engineEn: 'Kokoro-82M v1.0 (Apache 2.0)',
    enBlend: 'af_kore(0.60)+bf_emma(0.25)+af_aoede(0.15)',
    enSpeed: 0.89,
    descPt: 'Contralto brasileira acolhedora, pausada e carinhosa (Dona Rosa)',
    descEn: 'Rich, deeper warm elder female alto (Dona Rosa)',
  },
  zuri: {
    engine: 'Piper VITS pt_BR (edresson) + Kokoro-82M en-US',
    enginePt: 'Piper VITS pt_BR (CC BY 4.0)',
    ptModelo: 'pt_BR-edresson-medium',
    ptPitchHz: 168,
    ptLengthScale: 0.78,
    engineEn: 'Kokoro-82M v1.0 (Apache 2.0)',
    enBlend: 'af_sky(0.40)+af_nova(0.40)+am_liam(0.20)',
    enSpeed: 1.12,
    descPt: 'Voz brasileira ágil, leve e vibrante para manter o ritmo (Zuri)',
    descEn: 'Agile, punchy, non-binary sprinter (Zuri)',
  },
  maya: {
    engine: 'Piper VITS pt_BR (helena) + Kokoro-82M en-US',
    enginePt: 'Piper VITS pt_BR (MIT)',
    ptModelo: 'pt_BR-helena-medium',
    ptPitchHz: 251,
    ptLengthScale: 0.93,
    engineEn: 'Kokoro-82M v1.0 (Apache 2.0)',
    enBlend: 'af_heart(0.50)+af_bella(0.30)+bf_isabella(0.20)',
    enSpeed: 1.04,
    descPt: 'Voz feminina brasileira radiante, clara e energética (Maya)',
    descEn: 'Bright, joyful, bold female athlete (Maya)',
  },
};

export const TOTAL_AUDIOS_SALVOS = 0;
export const TAMANHO_AUDIOS_BYTES = 0;
export const ARQUIVOS_VOZ = {};

export function arquivoVozPorId(id) {
  return ARQUIVOS_VOZ[id] || null;
}
