import type { LocaleCode } from "./locales.ts";

export interface UiDictionary {
  metaTitle: string;
  metaDescription: string;
  navCreator: string;
  navSounds: string;
  navPoc: string;
  navGuides: string;
  navFaq: string;
  navMakeCta: string;
  languageLabel: string;
  heroBadge: string;
  heroTitlePre: string;
  heroTitleHighlight: string;
  heroTitlePost: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  trustNoSignup: string;
  trustPrivate: string;
  trustGuide: string;
  trustDuration: string;
  studioBadge: string;
  noLoginBannerTitle: string;
  noLoginBannerDesc: string;
  studioTitleHighlight: string;
  studioTitleRest: string;
  studioSubtitle: string;
  step1Title: string;
  dropTitle: string;
  dropSubtitle: string;
  browseBtn: string;
  samplesHint: string;
  step2Title: string;
  step3Title: string;
  motionLabel: string;
  voiceLabel: string;
  lengthLabel: string;
  moreTweaks: string;
  step4Title: string;
  playBtn: string;
  pauseBtn: string;
  restartBtn: string;
  step5Title: string;
  buildBundleBtn: string;
  remakeBtn: string;
  sendWhatsAppBtn: string;
  extraFilesBtn: string;
  examplesBadge: string;
  examplesTitle: string;
  examplesCta: string;
  howItWorksTitle: string;
  howSteps: ReadonlyArray<{ title: string; desc: string }>;
  compatBadge: string;
  compatibilityTitle: string;
  compatPocBtn: string;
  compatCards: ReadonlyArray<{ title: string; desc: string }>;
  faqTitle: string;
  faqItems: ReadonlyArray<{ question: string; answer: string }>;
  seoTitle: string;
  seoBody: string;
  seoBullets: readonly string[];
  footerTagline: string;
  footerLocalBadge: string;
  footerProduct: string;
  footerResources: string;
  footerAbout: string;
  footerContact: string;
  footerLegal: string;
  footerPrivacy: string;
  footerTerms: string;
  footerDisclaimerLink: string;
  footerCookies: string;
  footerCookieSettings: string;
  footerDisclaimer: string;
  consentTitle: string;
  consentDesc: string;
  consentEssential: string;
  consentAcceptAll: string;
  specsBadge: string;
  specsTitle: string;
  specsFullRefBtn: string;
  guidesBadge: string;
  guidesTitle: string;
  guidesBrowseAll: string;
  guidesReadBtn: string;
  faqViewAllBtn: string;
  faqAskBtn: string;
}

const EN_DICT: UiDictionary = {
  metaTitle: "WhatsApp Sound Stickers | Make Your Stickers Speak.",
  metaDescription:
    "Create WhatsApp sound stickers from images, GIFs, and videos directly in your browser. Add funny sound effects or record your voice, trim up to 10 seconds, and export WhatsApp-ready files with zero signup.",
  navCreator: "Creator",
  navSounds: "Sound Library",
  navPoc: "Compatibility",
  navGuides: "Guides",
  navFaq: "FAQ",
  navMakeCta: "Make a Sticker",
  languageLabel: "Language",
  heroBadge: "WHATSAPP SOUND STICKERS • 0.4–10s CLIPS",
  heroTitlePre: "MAKE YOUR ",
  heroTitleHighlight: "WHATSAPP STICKERS",
  heroTitlePost: " SPEAK.",
  heroSubtitle:
    "Turn your favourite images, GIFs and videos into animated sound stickers. Add funny sounds, record your voice and create your own reactions — directly in your browser.",
  heroPrimaryCta: "Make a Sound Sticker",
  heroSecondaryCta: "Explore Sound Library",
  trustNoSignup: "No WhatsApp Login or QR Needed",
  trustPrivate: "Private browser processing",
  trustGuide: "Android & iPhone compatibility guide",
  trustDuration: "5–10s audio where supported",
  studioBadge: "No WhatsApp Login • Zero QR Scan • 100% Browser-Private",
  noLoginBannerTitle: "No WhatsApp Login. No Account Connection — Unlike Other Tools.",
  noLoginBannerDesc:
    "Never scan QR codes or link your WhatsApp session anywhere. Create stickers safely on your own device and export clean files directly.",
  studioTitleHighlight: "Sound Sticker",
  studioTitleRest: "Studio",
  studioSubtitle:
    "Combine any photo, GIF, or short video with a sound effect or voice recording, trim up to 10 seconds, and export synchronized WhatsApp-ready media.",
  step1Title: "Choose an image, GIF or video",
  dropTitle: "Drop your sticker media here or tap to browse",
  dropSubtitle: "Supports PNG, JPG, WebP, GIF, MP4, MOV, WebM • Stays 100% in your browser",
  browseBtn: "Choose Image, GIF or Video",
  samplesHint: "Or try a ready-made sample sticker",
  step2Title: "Add sound or record voice",
  step3Title: "Fine-tune timing, audio & look",
  motionLabel: "Photo Motion Animation",
  voiceLabel: "Funny Voice Filter",
  lengthLabel: "Length:",
  moreTweaks: "More Tweaks (Trim, Waveform, Caption, Volume, Crop)",
  step4Title: "Synchronized Preview",
  playBtn: "Play",
  pauseBtn: "Pause",
  restartBtn: "Restart",
  step5Title: "Export & WhatsApp Handoff",
  buildBundleBtn: "Build Sound Sticker Bundle",
  remakeBtn: "Remake Sticker",
  sendWhatsAppBtn: "SEND TO WHATSAPP",
  extraFilesBtn: "All 5 Files & Technical Details",
  examplesBadge: "REACTION IDEAS",
  examplesTitle: "Sound Sticker Ideas Ready to Remix",
  examplesCta: "Make This Style",
  howItWorksTitle: "How to Make WhatsApp Sound Stickers in 3 Steps",
  howSteps: [
    {
      title: "Pick Your Visual",
      desc: "Drop any PNG, JPG, GIF, WebP, or short MP4/MOV/WebM clip — or paste an image directly with Ctrl+V.",
    },
    {
      title: "Add Sound & Effects",
      desc: "Choose from our royalty-free Sound Library, upload MP3/WAV/M4A/OGG, or record your own voice up to 10 seconds.",
    },
    {
      title: "Sync, Export & Share",
      desc: "FFmpeg WebAssembly creates synchronized MP4, adaptive WebP (≤950 KB), OGG Opus, MP3, and cover JPG locally.",
    },
  ],
  compatBadge: "HONEST PLATFORM COMPATIBILITY",
  compatibilityTitle: "WhatsApp Compatibility Guide (Android, iPhone & Desktop)",
  compatPocBtn: "Read Compatibility Guide",
  compatCards: [
    {
      title: "Android Chrome / Edge",
      desc: "Supports Web Share API file handoff for 512×512 MP4 and WebP. Because websites cannot host an Android ContentProvider, WhatsApp receives shared MP4s as video/GIF or lets you import clips in its built-in sticker editor where rolled out.",
    },
    {
      title: "iPhone Safari (iOS)",
      desc: "Supports Safari Share Sheet for exported MP4 & WebP files. Safari cannot write iOS custom pasteboard UTIs (net.whatsapp.third-party.sticker-pack), so save your 512×512 MP4 or image to Photos and import inside WhatsApp.",
    },
    {
      title: "Desktop (Windows / macOS)",
      desc: "Full FFmpeg WebAssembly editing, microphone recording, and instant 5-file downloads (sticker.mp4, sticker.webp, audio.ogg, audio.mp3, cover.jpg) with zero server uploads or QR pairing.",
    },
  ],
  faqTitle: "Frequently Asked Questions",
  faqItems: [
    {
      question: "How do I create a WhatsApp sound sticker in my browser?",
      answer:
        "Pick or drop an image, GIF, or short video in Step 1, choose a sound preset, upload audio, or record your voice in Step 2, adjust motion or timing (0.4 to 10 seconds) in Step 3, preview the synced result, and export WhatsApp-ready MP4, WebP, and OGG files directly on your device.",
    },
    {
      question: "Can a website send a native WhatsApp sound sticker directly to WhatsApp?",
      answer:
        "Not automatically. Modern mobile browsers cannot access Android's ContentProvider sticker pack Intent or iOS's custom UIPasteboard UTI ('net.whatsapp.third-party.sticker-pack'). A website can hand off 512×512 MP4 or WebP files via the OS Web Share sheet, export files for manual import, or use an opt-in operator Channel forward flow.",
    },
    {
      question: "Why do some stickers support 10 seconds while others support 5 seconds?",
      answer:
        "Static photo-based audio clips and MP4/OGG exports comfortably support up to 10 seconds. However, certain WhatsApp animated sticker pipelines enforce tighter file-size and duration limits (around 5 seconds and under 950 KB for animated WebP). Our studio lets you export 0.4–10s without silently cutting your audio.",
    },
    {
      question: "Are my photos, videos, or voice recordings uploaded to a server?",
      answer:
        "No. All image resizing, GIF/video trimming, Web Audio voice effects, and FFmpeg WebAssembly encoding run 100% locally in your browser. Nothing leaves your device unless you explicitly opt in to the WhatsApp Channel forwarder.",
    },
    {
      question: "What formats does WhatsApp Sound Stickers export?",
      answer:
        "Every export bundle produces five synchronized files: cover.jpg (512×512), audio.mp3 (44.1 kHz stereo), audio.ogg (48 kHz mono Opus), sticker.mp4 (512×512 H.264/AAC), and adaptive sticker.webp (512×512 animated WebP targeted at 950 KB or less).",
    },
    {
      question: "Does it work on iPhone Safari, Android Chrome, and Desktop?",
      answer:
        "Yes. Because we use single-threaded FFmpeg WebAssembly with same-origin Blob worker loading and Web Audio API, the studio runs in Chrome, Edge, Safari on iPhone, and Android Chrome without requiring any app install or QR code pairing.",
    },
  ],
  seoTitle: "Why Use a Browser-Based WhatsApp Sound Sticker Maker?",
  seoBody:
    "Traditional sticker apps often ask you to install bloated mobile binaries, sign in with phone numbers, or upload private memes to third-party clouds. WhatsApp Sound Stickers (whatsappsoundstickers.com) runs an in-browser studio powered by FFmpeg WebAssembly, Web Audio API, and HTML5 Canvas so you can create custom WhatsApp stickers with sound privately on Android, iPhone, and desktop.",
  seoBullets: [
    "512×512 H.264/AAC MP4 & Adaptive WebP (≤ 950 KB)",
    "48 kHz mono Opus OGG & 44.1 kHz stereo MP3 audio",
    "Animated Photo Motion + Chipmunk, Deep, and Echo filters",
    "Zero forced sign-up, zero private media uploads",
  ],
  footerTagline:
    "Make your stickers speak directly in your browser. Private local processing, zero forced signup, and honest platform compatibility.",
  footerLocalBadge: "Local Browser Processing",
  footerProduct: "Product",
  footerResources: "Resources",
  footerAbout: "About",
  footerContact: "Contact",
  footerLegal: "Legal & Privacy",
  footerPrivacy: "Privacy Policy",
  footerTerms: "Terms of Service",
  footerDisclaimerLink: "Disclaimer",
  footerCookies: "Cookie Policy",
  footerCookieSettings: "Cookie Settings",
  footerDisclaimer:
    "Independent web tool. Not affiliated with, endorsed by, or sponsored by WhatsApp LLC or Meta Platforms, Inc.",
  consentTitle: "Privacy & Cookie Preferences",
  consentDesc:
    "Your sticker media stays locally inside your browser. We use essential storage and Google Consent Mode v2 for optional analytics and advertising.",
  consentEssential: "Essential Only",
  consentAcceptAll: "Accept All",
  specsBadge: "FORMAT & CODEC SPECIFICATIONS",
  specsTitle: "Supported Formats, Timing Limits & Output Bundle",
  specsFullRefBtn: "Full Codec Reference",
  guidesBadge: "CREATOR KNOWLEDGE BASE",
  guidesTitle: "Guides, Compression Tips & Troubleshooting",
  guidesBrowseAll: "Browse All Guides",
  guidesReadBtn: "Read Guide",
  faqViewAllBtn: "Read Full FAQ & Troubleshooting",
  faqAskBtn: "Ask a Question",
};

const DICTIONARIES: Record<LocaleCode, UiDictionary> = {
  en: EN_DICT,
  es: {
    metaTitle: "Stickers con Sonido para WhatsApp | Haz que Hablen.",
    metaDescription:
      "Crea stickers con sonido para WhatsApp desde imágenes, GIFs y videos en tu navegador. Añade efectos o graba tu voz hasta 10 segundos sin registro.",
    navCreator: "Creador",
    navSounds: "Sonidos",
    navPoc: "Compatibilidad",
    navGuides: "Guías",
    navFaq: "Preguntas",
    navMakeCta: "Crear Sticker",
    languageLabel: "Idioma",
    heroBadge: "STICKERS CON SONIDO • CLIPS DE 0.4–10s",
    heroTitlePre: "HAZ QUE TUS ",
    heroTitleHighlight: "STICKERS DE WHATSAPP",
    heroTitlePost: " HABLEN.",
    heroSubtitle:
      "Convierte tus imágenes, GIFs y videos favoritos en stickers animados con sonido. Añade efectos divertidos o graba tu voz directamente en tu navegador.",
    heroPrimaryCta: "Crear Sticker con Sonido",
    heroSecondaryCta: "Explorar Sonidos",
    trustNoSignup: "Sin login ni conectar WhatsApp",
    trustPrivate: "Proceso privado local",
    trustGuide: "Guía Android y iPhone",
    trustDuration: "Audio de 5–10s compatible",
    studioBadge: "Sin login en WhatsApp • Cero QR • 100% en tu navegador",
    noLoginBannerTitle: "Sin iniciar sesión ni conectar tu WhatsApp — a diferencia de otros sitios.",
    noLoginBannerDesc:
      "Nunca escanees códigos QR ni vincules tu cuenta de WhatsApp. Crea y exporta archivos seguros directamente desde tu navegador.",
    studioTitleHighlight: "Estudio de Stickers",
    studioTitleRest: "con Sonido",
    studioSubtitle:
      "Combina cualquier foto, GIF o video corto con un sonido o grabación de voz, recorta hasta 10 segundos y exporta archivos listos para WhatsApp.",
    step1Title: "Elige una imagen, GIF o video",
    dropTitle: "Suelta tu archivo aquí o toca para buscar",
    dropSubtitle: "Soporta PNG, JPG, WebP, GIF, MP4, MOV, WebM • 100% local en tu navegador",
    browseBtn: "Elegir Imagen, GIF o Video",
    samplesHint: "O prueba una plantilla de ejemplo",
    step2Title: "Añade sonido o graba tu voz",
    step3Title: "Ajusta movimiento, audio y estilo",
    motionLabel: "Animación de Foto",
    voiceLabel: "Filtro de Voz Divertido",
    lengthLabel: "Duración:",
    moreTweaks: "Más Ajustes (Recorte, Forma de Onda, Texto, Volumen)",
    step4Title: "Vista Previa Sincronizada",
    playBtn: "Reproducir",
    pauseBtn: "Pausar",
    restartBtn: "Reiniciar",
    step5Title: "Exportar y Enviar a WhatsApp",
    buildBundleBtn: "Generar Sticker con Sonido",
    remakeBtn: "Volver a Crear",
    sendWhatsAppBtn: "ENVIAR A WHATSAPP",
    extraFilesBtn: "Los 5 Archivos y Detalles Técnicos",
    examplesBadge: "IDEAS DIVERTIDAS",
    examplesTitle: "Ideas de Stickers con Sonido Listas para Editar",
    examplesCta: "Usar este Estilo",
    howItWorksTitle: "Cómo crear stickers con sonido en 3 pasos",
    howSteps: [
      {
        title: "Elige tu Imagen o Video",
        desc: "Sube cualquier PNG, JPG, GIF, WebP o MP4/MOV/WebM corto, o pega una imagen con Ctrl+V.",
      },
      {
        title: "Añade Sonido y Efectos",
        desc: "Elige de nuestra biblioteca gratuita, sube MP3/WAV/M4A/OGG o graba tu voz hasta 10 segundos.",
      },
      {
        title: "Sincroniza, Exporta y Comparte",
        desc: "FFmpeg WebAssembly genera MP4 sincronizado, WebP animado (≤950 KB), OGG Opus, MP3 y portada JPG en tu dispositivo.",
      },
    ],
    compatBadge: "COMPATIBILIDAD HONESTA",
    compatibilityTitle: "Guía de compatibilidad de WhatsApp (Android, iPhone y PC)",
    compatPocBtn: "Leer Guía de Compatibilidad",
    compatCards: [
      {
        title: "Android Chrome / Edge",
        desc: "Soporta compartir archivos MP4 y WebP de 512×512 mediante Web Share API. Los sitios web no pueden usar un ContentProvider nativo de Android, así que WhatsApp recibe el MP4 como video/GIF o permite importarlo en su editor.",
      },
      {
        title: "iPhone Safari (iOS)",
        desc: "Compatible con la hoja de compartir de Safari para MP4 y WebP. Safari no permite escribir tipos UIPasteboard personalizados, así que guarda el MP4 o imagen en Fotos e impórtalo dentro de WhatsApp.",
      },
      {
        title: "Escritorio (Windows / macOS)",
        desc: "Edición completa con FFmpeg WebAssembly, grabación de micrófono y descarga instantánea de los 5 archivos sin subir nada a servidores ni escanear códigos QR.",
      },
    ],
    faqTitle: "Preguntas Frecuentes",
    faqItems: [
      {
        question: "¿Cómo creo un sticker con sonido en mi navegador?",
        answer:
          "Elige o suelta una foto, GIF o video en el Paso 1, selecciona un sonido o graba tu voz en el Paso 2, ajusta la animación o duración (0.4 a 10 segundos) en el Paso 3, revisa la vista previa y exporta tus archivos listos para WhatsApp.",
      },
      {
        question: "¿Puede una web enviar un sticker con sonido nativo directo a WhatsApp?",
        answer:
          "No automáticamente. Los navegadores no tienen acceso al ContentProvider de Android ni al UIPasteboard personalizado de iOS. Puedes compartir el MP4/WebP con la hoja de compartir del sistema, descargar los archivos o usar el reenvío opcional por Canal.",
      },
      {
        question: "¿Por qué algunos stickers permiten 10 segundos y otros 5?",
        answer:
          "Los clips MP4 y audio OGG soportan hasta 10 segundos completos. Algunos flujos de stickers animados en WhatsApp limitan la duración a ~5 segundos y el WebP a menos de 950 KB.",
      },
      {
        question: "¿Se suben mis fotos, videos o audios a un servidor?",
        answer:
          "No. Todo el procesamiento, efectos de voz y codificación FFmpeg WebAssembly ocurren 100% en tu navegador.",
      },
      {
        question: "¿Qué formatos exporta el creador?",
        answer:
          "Genera cinco archivos sincronizados: cover.jpg (512×512), audio.mp3, audio.ogg (Opus 48 kHz), sticker.mp4 (H.264/AAC) y sticker.webp animado (≤ 950 KB).",
      },
      {
        question: "¿Funciona en iPhone Safari, Android Chrome y PC?",
        answer:
          "Sí. Al usar Web Audio API y FFmpeg WebAssembly monohilo, funciona directamente en iPhone, Android y computadoras sin instalar aplicaciones.",
      },
    ],
    seoTitle: "¿Por qué usar un creador de stickers con sonido en el navegador?",
    seoBody:
      "Las apps tradicionales suelen pedir permisos innecesarios, cuentas o subir tus memes a servidores externos. WhatsApp Sound Stickers procesa todo localmente en tu navegador con FFmpeg WebAssembly, Web Audio API y Canvas HTML5.",
    seoBullets: [
      "MP4 H.264/AAC y WebP animado de 512×512 (≤ 950 KB)",
      "Audio OGG Opus de 48 kHz y MP3 estéreo de 44.1 kHz",
      "Animaciones de foto + filtros Ardilla, Grave y Eco",
      "Sin registro obligatorio ni subida de medios privados",
    ],
    footerTagline:
      "Haz que tus stickers hablen directamente en tu navegador. Procesamiento privado local, sin registro y compatibilidad transparente.",
    footerLocalBadge: "Procesamiento Local",
    footerProduct: "Producto",
    footerResources: "Recursos",
    footerAbout: "Acerca de",
    footerContact: "Contacto",
    footerLegal: "Legal y Privacidad",
    footerPrivacy: "Política de Privacidad",
    footerTerms: "Términos de Servicio",
    footerDisclaimerLink: "Aviso Legal",
    footerCookies: "Política de Cookies",
    footerCookieSettings: "Configurar Cookies",
    footerDisclaimer:
      "Herramienta web independiente. No afiliada ni respaldada por WhatsApp LLC o Meta Platforms, Inc.",
    consentTitle: "Preferencias de Privacidad y Cookies",
    consentDesc:
      "Tus archivos de sticker se procesan localmente en tu navegador. Usamos almacenamiento esencial y Google Consent Mode v2 para analítica y anuncios opcionales.",
    consentEssential: "Solo Esenciales",
    consentAcceptAll: "Aceptar Todo",
    specsBadge: "FORMATOS Y CÓDECS",
    specsTitle: "Formatos Compatibles, Límites de Duración y Exportación",
    specsFullRefBtn: "Referencia Completa de Códecs",
    guidesBadge: "BASE DE CONOCIMIENTO",
    guidesTitle: "Guías, Compresión WebP y Solución de Problemas",
    guidesBrowseAll: "Ver Todas las Guías",
    guidesReadBtn: "Leer Guía",
    faqViewAllBtn: "Ver Preguntas y Soluciones",
    faqAskBtn: "Hacer una Pregunta",
  },
  pt: {
    metaTitle: "Figurinhas com Som para WhatsApp | Faça Elas Falarem.",
    metaDescription:
      "Crie figurinhas com áudio para WhatsApp a partir de imagens, GIFs e vídeos direto no navegador. Adicione sons ou grave sua voz até 10 segundos grátis.",
    navCreator: "Criador",
    navSounds: "Sons",
    navPoc: "Compatibilidade",
    navGuides: "Guias",
    navFaq: "FAQ",
    navMakeCta: "Criar Figurinha",
    languageLabel: "Idioma",
    heroBadge: "FIGURINHAS COM SOM • CLIPES DE 0.4–10s",
    heroTitlePre: "FAÇA SUAS ",
    heroTitleHighlight: "FIGURINHAS DO WHATSAPP",
    heroTitlePost: " FALAREM.",
    heroSubtitle:
      "Transforme imagens, GIFs e vídeos em figurinhas animadas com som. Adicione efeitos engraçados ou grave sua voz direto no navegador.",
    heroPrimaryCta: "Criar Figurinha com Som",
    heroSecondaryCta: "Explorar Biblioteca de Sons",
    trustNoSignup: "Sem login ou conexão ao WhatsApp",
    trustPrivate: "Processamento local privado",
    trustGuide: "Guia Android e iPhone",
    trustDuration: "Áudio de 5–10s suportado",
    studioBadge: "Sem login no WhatsApp • Zero QR Code • 100% no navegador",
    noLoginBannerTitle: "Sem login e sem conectar seu WhatsApp — diferente de outras ferramentas.",
    noLoginBannerDesc:
      "Nunca escaneie QR codes nem vincule sua sessão do WhatsApp. Crie e exporte arquivos com total segurança no seu navegador.",
    studioTitleHighlight: "Estúdio de Figurinhas",
    studioTitleRest: "com Som",
    studioSubtitle:
      "Combine qualquer foto, GIF ou vídeo curto com áudio ou gravação de voz, corte até 10 segundos e exporte arquivos prontos para WhatsApp.",
    step1Title: "Escolha uma imagem, GIF ou vídeo",
    dropTitle: "Solte sua mídia aqui ou toque para escolher",
    dropSubtitle: "Aceita PNG, JPG, WebP, GIF, MP4, MOV, WebM • 100% no seu navegador",
    browseBtn: "Escolher Imagem, GIF ou Vídeo",
    samplesHint: "Ou teste um modelo pronto",
    step2Title: "Adicione som ou grave sua voz",
    step3Title: "Ajuste movimento, áudio e visual",
    motionLabel: "Animação da Foto",
    voiceLabel: "Filtro de Voz Divertido",
    lengthLabel: "Duração:",
    moreTweaks: "Mais Ajustes (Corte, Onda, Legenda, Volume)",
    step4Title: "Prévia Sincronizada",
    playBtn: "Tocar",
    pauseBtn: "Pausar",
    restartBtn: "Reiniciar",
    step5Title: "Exportar e Enviar para WhatsApp",
    buildBundleBtn: "Gerar Figurinha com Som",
    remakeBtn: "Refazer Figurinha",
    sendWhatsAppBtn: "ENVIAR PARA WHATSAPP",
    extraFilesBtn: "Todos os 5 Arquivos e Detalhes",
    examplesBadge: "IDEIAS DE REAÇÃO",
    examplesTitle: "Ideias de Figurinhas com Som para Remixar",
    examplesCta: "Usar este Estilo",
    howItWorksTitle: "Como fazer figurinhas com som em 3 passos",
    howSteps: [
      {
        title: "Escolha sua Imagem ou Vídeo",
        desc: "Envie qualquer PNG, JPG, GIF, WebP ou MP4/MOV/WebM curto — ou cole uma imagem com Ctrl+V.",
      },
      {
        title: "Adicione Som e Efeitos",
        desc: "Escolha na biblioteca gratuita, envie MP3/WAV/M4A/OGG ou grave sua voz até 10 segundos.",
      },
      {
        title: "Sincronize, Exporte e Envie",
        desc: "O FFmpeg WebAssembly cria MP4 sincronizado, WebP animado (≤950 KB), OGG Opus, MP3 e capa JPG localmente.",
      },
    ],
    compatBadge: "COMPATIBILIDADE TRANSPARENTE",
    compatibilityTitle: "Guia de compatibilidade do WhatsApp (Android, iPhone e PC)",
    compatPocBtn: "Ler Guia de Compatibilidade",
    compatCards: [
      {
        title: "Android Chrome / Edge",
        desc: "Suporta compartilhamento de MP4 e WebP 512×512 via Web Share API. Sites não podem hospedar um ContentProvider nativo do Android, então o WhatsApp recebe o MP4 como vídeo/GIF ou permite importar no editor.",
      },
      {
        title: "iPhone Safari (iOS)",
        desc: "Suporta a folha de compartilhamento do Safari para MP4 e WebP. O Safari bloqueia UIPasteboard customizado, portanto salve na Galeria e importe dentro do WhatsApp.",
      },
      {
        title: "Desktop (Windows / macOS)",
        desc: "Edição completa via FFmpeg WebAssembly, gravação de microfone e download direto dos 5 arquivos sem envio para servidores.",
      },
    ],
    faqTitle: "Perguntas Frequentes",
    faqItems: [
      {
        question: "Como faço uma figurinha com som no navegador?",
        answer:
          "Escolha uma imagem, GIF ou vídeo no Passo 1, selecione um som ou grave sua voz no Passo 2, ajuste a animação e duração (0.4 a 10s) no Passo 3, confira a prévia e baixe os arquivos prontos.",
      },
      {
        question: "Um site consegue enviar figurinhas com som nativas direto para o WhatsApp?",
        answer:
          "Não automaticamente. Navegadores móveis não acessam o ContentProvider do Android nem o UIPasteboard do iOS. Você pode compartilhar o MP4/WebP pelo menu nativo do celular, baixar os arquivos ou usar o envio opcional para o Canal.",
      },
      {
        question: "Por que algumas figurinhas aceitam 10s e outras 5s?",
        answer:
          "MP4 e áudio OGG suportam até 10 segundos. Já alguns fluxos de figurinha animada no WhatsApp limitam a ~5 segundos e WebP abaixo de 950 KB.",
      },
      {
        question: "Minhas fotos ou áudios são enviados para algum servidor?",
        answer:
          "Não. Todo o processamento e codificação FFmpeg WebAssembly acontecem localmente no seu navegador.",
      },
      {
        question: "Quais formatos são exportados?",
        answer:
          "Cinco arquivos sincronizados: cover.jpg (512×512), audio.mp3, audio.ogg (Opus 48 kHz), sticker.mp4 (H.264/AAC) e sticker.webp animado (≤ 950 KB).",
      },
      {
        question: "Funciona no iPhone Safari, Android Chrome e PC?",
        answer:
          "Sim. Funciona diretamente no navegador sem instalar aplicativos ou parear QR code.",
      },
    ],
    seoTitle: "Por que usar um criador de figurinhas com som no navegador?",
    seoBody:
      "Aplicativos comuns exigem cadastro, permissões excessivas ou envio de mídia privada para servidores. O WhatsApp Sound Stickers processa tudo no seu navegador usando FFmpeg WebAssembly, Web Audio API e Canvas HTML5.",
    seoBullets: [
      "MP4 H.264/AAC e WebP animado 512×512 (≤ 950 KB)",
      "Áudio OGG Opus 48 kHz e MP3 estéreo 44.1 kHz",
      "Animação para fotos + filtros Esquilo, Grave e Eco",
      "Sem cadastro obrigatório e zero envio privado",
    ],
    footerTagline:
      "Faça suas figurinhas falarem direto no navegador. Processamento local privado, sem cadastro e compatibilidade honesta.",
    footerLocalBadge: "Processamento Local",
    footerProduct: "Produto",
    footerResources: "Recursos",
    footerAbout: "Sobre",
    footerContact: "Contato",
    footerLegal: "Legal e Privacidade",
    footerPrivacy: "Política de Privacidade",
    footerTerms: "Termos de Uso",
    footerDisclaimerLink: "Aviso Legal",
    footerCookies: "Política de Cookies",
    footerCookieSettings: "Configurar Cookies",
    footerDisclaimer:
      "Ferramenta web independente. Não afiliada à WhatsApp LLC ou Meta Platforms, Inc.",
    consentTitle: "Preferências de Privacidade e Cookies",
    consentDesc:
      "Suas figurinhas são processadas localmente no navegador. Usamos armazenamento essencial e Google Consent Mode v2 para análises e anúncios opcionais.",
    consentEssential: "Apenas Essenciais",
    consentAcceptAll: "Aceitar Tudo",
    specsBadge: "ESPECIFICAÇÕES DE FORMATO",
    specsTitle: "Formatos Suportados, Limites e Pacote de Saída",
    specsFullRefBtn: "Referência Completa de Codecs",
    guidesBadge: "GUIA DO CRIADOR",
    guidesTitle: "Tutoriais, Compressão WebP e Soluções",
    guidesBrowseAll: "Ver Todos os Guias",
    guidesReadBtn: "Ler Guia",
    faqViewAllBtn: "Ver FAQ Completo e Ajuda",
    faqAskBtn: "Enviar Dúvida",
  },
  ta: {
    metaTitle: "WhatsApp ஒலி ஸ்டிக்கர்கள் | உங்கள் ஸ்டிக்கர்களைப் பேச வைக்கவும்.",
    metaDescription:
      "படங்கள், GIF மற்றும் வீடியோக்களிலிருந்து உலாவியிலேயே WhatsApp ஒலி ஸ்டிக்கர்களை உருவாக்குங்கள். பதிவு இல்லாமல் 10 வினாடிகள் வரை ஒலி சேர்க்கலாம்.",
    navCreator: "உருவாக்கி",
    navSounds: "ஒலி நூலகம்",
    navPoc: "இணக்கம்",
    navGuides: "வழிகாட்டி",
    navFaq: "கேள்விகள்",
    navMakeCta: "ஸ்டிக்கர் உருவாக்கு",
    languageLabel: "மொழி",
    heroBadge: "WHATSAPP ஒலி ஸ்டிக்கர்கள் • 0.4–10s கிளிப்புகள்",
    heroTitlePre: "உங்கள் ",
    heroTitleHighlight: "WHATSAPP ஸ்டிக்கர்களை",
    heroTitlePost: " பேச வைக்கவும்.",
    heroSubtitle:
      "உங்கள் படங்கள், GIFகள் மற்றும் வீடியோக்களை ஒலியுடன் கூடிய ஸ்டிக்கர்களாக மாற்றுங்கள். வேடிக்கையான ஒலிகள் அல்லது உங்கள் குரலை உலாவியிலேயே சேர்க்கவும்.",
    heroPrimaryCta: "ஒலி ஸ்டிக்கர் உருவாக்கு",
    heroSecondaryCta: "ஒலிகளைப் பார்க்க",
    trustNoSignup: "WhatsApp உள்நுழைவு / QR தேவையில்லை",
    trustPrivate: "உலாவிக்குள் தனிப்பட்ட செயலாக்கம்",
    trustGuide: "Android & iPhone வழிகாட்டி",
    trustDuration: "5–10s ஒலி ஆதரவு",
    studioBadge: "WhatsApp உள்நுழைவு இல்லை • QR ஸ்கேன் இல்லை • 100% உலாவியில்",
    noLoginBannerTitle: "WhatsApp உள்நுழைவு இல்லை. கணக்கு இணைப்பு இல்லை — மற்ற தளங்களைப் போலல்ல.",
    noLoginBannerDesc:
      "QR குறியீடுகளை ஸ்கேன் செய்யவோ உங்கள் WhatsApp கணக்கை இணைக்கவோ தேவையில்லை — பாதுகாப்பாக உங்கள் உலாவியிலேயே உருவாக்குங்கள்.",
    studioTitleHighlight: "ஒலி ஸ்டிக்கர்",
    studioTitleRest: "ஸ்டுடியோ",
    studioSubtitle:
      "புகைப்படம், GIF அல்லது குறுகிய வீடியோவுடன் ஒலி அல்லது குரல் பதிவை இணைத்து 10 வினாடிகளுக்குள் WhatsApp-க்கு தயாராக ஏற்றுமதி செய்யுங்கள்.",
    step1Title: "படம், GIF அல்லது வீடியோவைத் தேர்ந்தெடுக்கவும்",
    dropTitle: "உங்கள் கோப்பை இங்கே விடவும் அல்லது தேர்ந்தெடுக்கவும்",
    dropSubtitle: "PNG, JPG, WebP, GIF, MP4, MOV, WebM • உலாவிக்குள் மட்டுமே இயங்கும்",
    browseBtn: "படம், GIF அல்லது வீடியோ தேர்வு செய்",
    samplesHint: "அல்லது மாதிரி ஸ்டிக்கரை முயற்சிக்கவும்",
    step2Title: "ஒலி சேர்க்கவும் அல்லது குரல் பதிவு செய்யவும்",
    step3Title: "அசைவு, ஒலி மற்றும் வடிவத்தை சரிசெய்யவும்",
    motionLabel: "புகைப்பட அசைவு (Motion)",
    voiceLabel: "குரல் விளைவு (Voice Filter)",
    lengthLabel: "நீளம்:",
    moreTweaks: "கூடுதல் அமைப்புகள் (நேரம், உரை, ஒலி அளவு)",
    step4Title: "ஒத்திசைக்கப்பட்ட முன்னோட்டம்",
    playBtn: "இயக்கு",
    pauseBtn: "நிறுத்து",
    restartBtn: "மீண்டும் தொடங்கு",
    step5Title: "ஏற்றுமதி மற்றும் WhatsApp பகிர்வு",
    buildBundleBtn: "ஒலி ஸ்டிக்கர் உருவாக்கு",
    remakeBtn: "மீண்டும் உருவாக்கு",
    sendWhatsAppBtn: "WHATSAPP-க்கு அனுப்பு",
    extraFilesBtn: "அனைத்து 5 கோப்புகள் & விவரங்கள்",
    examplesBadge: "யோசனைகள்",
    examplesTitle: "உடனே உருவாக்கக்கூடிய ஒலி ஸ்டிக்கர் யோசனைகள்",
    examplesCta: "இதை முயற்சி செய்",
    howItWorksTitle: "3 படிகளில் WhatsApp ஒலி ஸ்டிக்கர் உருவாக்குவது எப்படி",
    howSteps: [
      {
        title: "படம் அல்லது வீடியோவைத் தேர்வு செய்",
        desc: "PNG, JPG, GIF, WebP அல்லது குறுகிய MP4 வீடியோவை பதிவேற்றவும் அல்லது Ctrl+V மூலம் ஒட்டவும்.",
      },
      {
        title: "ஒலி மற்றும் விளைவுகளைச் சேர்",
        desc: "இலவச ஒலி நூலகத்திலிருந்து தேர்வு செய்யவும், MP3/WAV சேர்க்கவும் அல்லது 10 வினாடி வரை குரல் பதிவு செய்யவும்.",
      },
      {
        title: "ஏற்றுமதி செய்து பகிர்",
        desc: "FFmpeg WebAssembly மூலம் MP4, அனிமேஷன் WebP (≤950 KB), OGG Opus, MP3 மற்றும் cover.jpg உடனே தயாராகும்.",
      },
    ],
    compatBadge: "வெளிப்படையான இணக்கத் தகவல்",
    compatibilityTitle: "WhatsApp இணக்க வழிகாட்டி (Android, iPhone & கணினி)",
    compatPocBtn: "இணக்க வழிகாட்டியைப் படி",
    compatCards: [
      {
        title: "Android Chrome / Edge",
        desc: "Web Share API மூலம் 512×512 MP4 மற்றும் WebP கோப்புகளைப் பகிரலாம். இணையதளங்கள் Android ContentProvider இயக்க முடியாததால், WhatsApp MP4-ஐ வீடியோ/GIF ஆகப் பெறும்.",
      },
      {
        title: "iPhone Safari (iOS)",
        desc: "Safari Share Sheet மூலம் MP4 மற்றும் WebP பகிரலாம். iOS UIPasteboard கட்டுப்பாடு காரணமாக, Photos-இல் சேமித்து WhatsApp உள்ளே இறக்குமதி செய்யவும்.",
      },
      {
        title: "கணினி (Windows / macOS)",
        desc: "முழு FFmpeg WebAssembly எடிட்டிங், மைக்ரோஃபோன் பதிவு மற்றும் 5 கோப்புகளையும் உடனே பதிவிறக்கம் செய்யலாம்.",
      },
    ],
    faqTitle: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
    faqItems: [
      {
        question: "உலாவியிலேயே WhatsApp ஒலி ஸ்டிக்கர் உருவாக்குவது எப்படி?",
        answer:
          "படி 1-ல் படம், GIF அல்லது வீடியோவைத் தேர்வு செய்து, படி 2-ல் ஒலி அல்லது குரல் பதிவைச் சேர்த்து, படி 3-ல் அசைவு மற்றும் நேரத்தை (0.4–10s) அமைத்து ஏற்றுமதி செய்யவும்.",
      },
      {
        question: "இணையதளத்திலிருந்து நேரடியாக WhatsApp-க்கு ஒலி ஸ்டிக்கர் அனுப்ப முடியுமா?",
        answer:
          "தானாக முடியாது. மொபைல் உலாவிகளுக்கு Android ContentProvider மற்றும் iOS UIPasteboard அனுமதி இல்லை. எனவே Web Share வழியாக MP4/WebP பகிரலாம் அல்லது சேனல் வழியாக forward செய்யலாம்.",
      },
      {
        question: "சில ஸ்டிக்கர்கள் 10 வினாடியும் சில 5 வினாடியும் ஏன்?",
        answer:
          "MP4 மற்றும் OGG ஒலி 10 வினாடி வரை ஆதரிக்கின்றன; சில WhatsApp அனிமேஷன் ஸ்டிக்கர் வரம்புகள் ~5 வினாடி மற்றும் 950 KB-க்குள் இருக்கும்.",
      },
      {
        question: "என் புகைப்படங்கள் அல்லது குரல் பதிவு சர்வரில் சேமிக்கப்படுமா?",
        answer:
          "இல்லை. அனைத்து செயலாக்கமும் உங்கள் உலாவிக்குள் மட்டுமே நடக்கும்.",
      },
      {
        question: "என்ன கோப்பு வடிவங்கள் கிடைக்கும்?",
        answer:
          "cover.jpg (512×512), audio.mp3, audio.ogg (Opus), sticker.mp4 மற்றும் sticker.webp (≤ 950 KB) ஆகிய 5 கோப்புகள் கிடைக்கும்.",
      },
      {
        question: "இது iPhone Safari, Android Chrome மற்றும் கணினியில் வேலை செய்யுமா?",
        answer:
          "ஆம். எந்த செயலியும் நிறுவாமல் அல்லது QR ஸ்கேன் செய்யாமல் அனைத்து நவீன உலாவிகளிலும் இயங்கும்.",
      },
    ],
    seoTitle: "உலாவி அடிப்படையிலான WhatsApp ஒலி ஸ்டிக்கர் மேக்கரை ஏன் பயன்படுத்த வேண்டும்?",
    seoBody:
      "பல மொபைல் செயலிகள் கணக்கு பதிவு அல்லது தனியார் கோப்புகளை சர்வரில் ஏற்றக் கோருகின்றன. WhatsApp Sound Stickers உங்கள் உலாவியிலேயே FFmpeg WebAssembly மற்றும் Web Audio API மூலம் பாதுகாப்பாகச் செயல்படுகிறது.",
    seoBullets: [
      "512×512 H.264/AAC MP4 & அனிமேஷன் WebP (≤ 950 KB)",
      "48 kHz Opus OGG & 44.1 kHz MP3 ஒலி",
      "புகைப்பட அசைவு + Chipmunk, Deep, Echo குரல் விளைவுகள்",
      "பதிவு தேவையில்லை, கோப்புகள் சாதனத்தை விட்டு வெளியேறாது",
    ],
    footerTagline:
      "உங்கள் உலாவியிலேயே ஸ்டிக்கர்களைப் பேச வையுங்கள். தனிப்பட்ட உள்ளூர் செயலாக்கம் மற்றும் பதிவு தேவையில்லை.",
    footerLocalBadge: "உள்ளூர் உலாவி செயலாக்கம்",
    footerProduct: "தயாரிப்பு",
    footerResources: "வளங்கள்",
    footerAbout: "எங்களைப் பற்றி",
    footerContact: "தொடர்பு கொள்ள",
    footerLegal: "சட்டம் & தனியுரிமை",
    footerPrivacy: "தனியுரிமைக் கொள்கை",
    footerTerms: "சேவை விதிமுறைகள்",
    footerDisclaimerLink: "பொறுப்புத் துறப்பு",
    footerCookies: "குக்கீ கொள்கை",
    footerCookieSettings: "குக்கீ அமைப்புகள்",
    footerDisclaimer:
      "சுயாதீன இணைய கருவி. WhatsApp LLC அல்லது Meta Platforms, Inc. உடன் இணைக்கப்படவில்லை.",
    consentTitle: "தனியுரிமை & குக்கீ விருப்பங்கள்",
    consentDesc:
      "உங்கள் ஸ்டிக்கர் கோப்புகள் உலாவியிலேயே உள்ளூரில் செயலாக்கப்படுகின்றன. அத்தியாவசிய சேமிப்பு மற்றும் விருப்ப விளம்பரங்களுக்கு Google Consent Mode v2 பயன்படுத்துகிறோம்.",
    consentEssential: "அத்தியாவசியம் மட்டும்",
    consentAcceptAll: "அனைத்தையும் ஏற்கவும்",
    specsBadge: "வடிவம் & கோடெக் விவரங்கள்",
    specsTitle: "ஆதரிக்கப்படும் கோப்புகள், நேர வரம்பு & வெளியீடு",
    specsFullRefBtn: "முழு கோடெக் வழிகாட்டி",
    guidesBadge: "படைப்பாளி வழிகாட்டிகள்",
    guidesTitle: "வழிகாட்டிகள், WebP சுருக்கம் & தீர்வுகள்",
    guidesBrowseAll: "அனைத்து வழிகாட்டிகள்",
    guidesReadBtn: "படிக்கவும்",
    faqViewAllBtn: "முழு கேள்வி-பதில் பார்க்க",
    faqAskBtn: "கேள்வி கேட்க",
  },
  si: {
    metaTitle: "WhatsApp ශබ්ද ස්ටිකර් | ඔබේ ස්ටිකර් කතා කරවන්න.",
    metaDescription:
      "පින්තූර, GIF සහ වීඩියෝ වලින් බ්‍රව්සරය තුළම WhatsApp ශබ්ද ස්ටිකර් සාදන්න. ලියාපදිංචියකින් තොරව තත්පර 10 දක්වා ශබ්ද එක් කරන්න.",
    navCreator: "නිර්මාපකය",
    navSounds: "ශබ්ද එකතුව",
    navPoc: "ගැළපුම",
    navGuides: "මගපෙන්වීම්",
    navFaq: "ප්‍රශ්න",
    navMakeCta: "ස්ටිකරයක් සාදන්න",
    languageLabel: "භාෂාව",
    heroBadge: "WHATSAPP ශබ්ද ස්ටිකර් • තත්. 0.4–10 ක්ලිප්",
    heroTitlePre: "ඔබේ ",
    heroTitleHighlight: "WHATSAPP ස්ටිකර්",
    heroTitlePost: " කතා කරවන්න.",
    heroSubtitle:
      "ඔබේ ප්‍රියතම පින්තූර, GIF සහ වීඩියෝ ශබ්ද සහිත සජීවී ස්ටිකර් බවට පත් කරන්න. විනෝදජනක ශබ්ද හෝ ඔබේ කටහඬ බ්‍රව්සරය තුළම එක් කරන්න.",
    heroPrimaryCta: "ශබ්ද ස්ටිකරයක් සාදන්න",
    heroSecondaryCta: "ශබ්ද එකතුව බලන්න",
    trustNoSignup: "WhatsApp ලොගින් හෝ QR අවශ්‍ය නැත",
    trustPrivate: "පුද්ගලික බ්‍රව්සර් සැකසුම",
    trustGuide: "Android සහ iPhone මාර්ගෝපදේශය",
    trustDuration: "තත්. 5–10 ශබ්ද සහාය",
    studioBadge: "WhatsApp ලොගින් නැත • QR ස්කෑන් නැත • 100% බ්‍රව්සරය තුළ",
    noLoginBannerTitle: "WhatsApp ලොගින් හෝ ගිණුම් සම්බන්ධ කිරීමක් නැත — අනෙක් මෙවලම් මෙන් නොවේ.",
    noLoginBannerDesc:
      "කිසිවිටෙක QR කේත ස්කෑන් කිරීම හෝ WhatsApp ගිණුම සම්බන්ධ කිරීම අවශ්‍ය නැත — ආරක්ෂිතව බ්‍රව්සරයේ සාදා export කරන්න.",
    studioTitleHighlight: "ශබ්ද ස්ටිකර්",
    studioTitleRest: "ස්ටුඩියෝව",
    studioSubtitle:
      "ඕනෑම ඡායාරූපයක්, GIF හෝ කෙටි වීඩියෝවක් ශබ්දයක් සමඟ සම්බන්ධ කර තත්පර 10 දක්වා සකසා WhatsApp සඳහා export කරන්න.",
    step1Title: "පින්තූරයක්, GIF හෝ වීඩියෝවක් තෝරන්න",
    dropTitle: "ඔබේ ගොනුව මෙහි දමන්න හෝ තෝරන්න",
    dropSubtitle: "PNG, JPG, WebP, GIF, MP4, MOV, WebM • 100% ඔබේ බ්‍රව්සරයේ",
    browseBtn: "පින්තූර, GIF හෝ වීඩියෝ තෝරන්න",
    samplesHint: "නැතිනම් නියැදි ස්ටිකරයක් අත්හදා බලන්න",
    step2Title: "ශබ්දයක් එක් කරන්න හෝ හඬ පටිගත කරන්න",
    step3Title: "චලනය, ශබ්දය සහ පෙනුම සකසන්න",
    motionLabel: "ඡායාරූප චලන (Motion)",
    voiceLabel: "කටහඬ ප්‍රයෝග (Voice)",
    lengthLabel: "දිග:",
    moreTweaks: "වැඩිදුර සැකසුම් (කැපීම, ශීර්ෂපාඨ, ශබ්ද මට්ටම)",
    step4Title: "සමමුහුර්ත පෙරදසුන",
    playBtn: "ධාවනය",
    pauseBtn: "විරාමය",
    restartBtn: "නැවත අරඹන්න",
    step5Title: "Export සහ WhatsApp වෙත යැවීම",
    buildBundleBtn: "ශබ්ද ස්ටිකරය සාදන්න",
    remakeBtn: "නැවත සාදන්න",
    sendWhatsAppBtn: "WHATSAPP වෙත යවන්න",
    extraFilesBtn: "සියලු ගොනු 5 සහ තාක්ෂණික විස්තර",
    examplesBadge: "නිර්මාණ අදහස්",
    examplesTitle: "විනෝදජනක ශබ්ද ස්ටිකර් අදහස්",
    examplesCta: "මෙය උත්සාහ කරන්න",
    howItWorksTitle: "පියවර 3කින් WhatsApp ශබ්ද ස්ටිකර් සාදන ආකාරය",
    howSteps: [
      {
        title: "පින්තූරය හෝ වීඩියෝව තෝරන්න",
        desc: "PNG, JPG, GIF, WebP හෝ කෙටි MP4 ගොනුවක් තෝරන්න — නැතිනම් Ctrl+V මගින් අලවන්න.",
      },
      {
        title: "ශබ්දය සහ ප්‍රයෝග එක් කරන්න",
        desc: "අපගේ ශබ්ද එකතුවෙන් තෝරන්න, MP3/WAV උඩුගත කරන්න හෝ තත්පර 10 දක්වා ඔබේ කටහඬ පටිගත කරන්න.",
      },
      {
        title: "Export කර බෙදාගන්න",
        desc: "FFmpeg WebAssembly මගින් සමමුහුර්ත MP4, සජීවී WebP (≤950 KB), OGG Opus, MP3 සහ cover.jpg සාදයි.",
      },
    ],
    compatBadge: "සත්‍ය ගැළපුම් තොරතුරු",
    compatibilityTitle: "WhatsApp ගැළපුම් මාර්ගෝපදේශය (Android, iPhone සහ PC)",
    compatPocBtn: "ගැළපුම් මාර්ගෝපදේශය කියවන්න",
    compatCards: [
      {
        title: "Android Chrome / Edge",
        desc: "Web Share API මගින් 512×512 MP4 සහ WebP බෙදාගත හැක. වෙබ් අඩවි වලට Android ContentProvider භාවිතා කළ නොහැකි බැවින් WhatsApp MP4 වීඩියෝ/GIF ලෙස ලබා ගනී.",
      },
      {
        title: "iPhone Safari (iOS)",
        desc: "Safari Share Sheet මගින් MP4 සහ WebP බෙදාගත හැක. Photos වෙත සුරැක WhatsApp ඇතුළත ස්ටිකර් සාදන්න.",
      },
      {
        title: "පරිගණකය (Windows / macOS)",
        desc: "සම්පූර්ණ FFmpeg WebAssembly සංස්කරණය, මයික්‍රෆෝන් පටිගත කිරීම සහ ගොනු 5ම ක්ෂණිකව බාගත කළ හැක.",
      },
    ],
    faqTitle: "නිතර අසන ප්‍රශ්න",
    faqItems: [
      {
        question: "බ්‍රව්සරය තුළම WhatsApp ශබ්ද ස්ටිකරයක් සාදාගන්නේ කෙසේද?",
        answer:
          "පියවර 1 හි පින්තූරයක් හෝ වීඩියෝවක් තෝරා, පියවර 2 හි ශබ්දයක් හෝ හඬ පටිගත කිරීමක් එක් කර, පියවර 3 හි චලනය හා කාලය (තත්. 0.4–10) සකසා export කරන්න.",
      },
      {
        question: "වෙබ් අඩවියකින් කෙලින්ම WhatsApp වෙත ශබ්ද ස්ටිකර් යැවිය හැකිද?",
        answer:
          "ස්වයංක්‍රීයව නොහැක. බ්‍රව්සර වලට Android ContentProvider හෝ iOS UIPasteboard වෙත ප්‍රවේශය නැත. Web Share හරහා MP4/WebP යැවීම හෝ Channel forward ක්‍රමය භාවිතා කළ හැක.",
      },
      {
        question: "සමහර ස්ටිකර් තත්. 10 සහ තවත් සමහරක් තත්. 5 වන්නේ ඇයි?",
        answer:
          "MP4 සහ OGG තත්. 10 දක්වා සහාය දක්වයි; සමහර WhatsApp සජීවී ස්ටිකර් තත්. ~5 සහ 950 KB සීමාවකට යටත් වේ.",
      },
      {
        question: "මගේ ඡායාරූප හෝ හඬ පටිගත කිරීම් සර්වරයට උඩුගත වේද?",
        answer:
          "නැත. සියලුම සැකසුම් 100% ඔබේ බ්‍රව්සරය තුළම සිදු වේ.",
      },
      {
        question: "ලැබෙන ගොනු ආකෘති මොනවාද?",
        answer:
          "cover.jpg (512×512), audio.mp3, audio.ogg (Opus), sticker.mp4 සහ sticker.webp (≤ 950 KB).",
      },
      {
        question: "මෙය iPhone Safari, Android Chrome සහ PC හි ක්‍රියා කරයිද?",
        answer:
          "ඔව්. කිසිදු app එකක් ස්ථාපනය නොකර හෝ QR ස්කෑන් නොකර ක්‍රියා කරයි.",
      },
    ],
    seoTitle: "බ්‍රව්සර් පාදක WhatsApp ශබ්ද ස්ටිකර් නිර්මාපකයක් භාවිතා කරන්නේ ඇයි?",
    seoBody:
      "සාමාන්‍ය ඇප් මගින් ගිණුම් හෝ පුද්ගලික ගොනු උඩුගත කිරීම ඉල්ලා සිටියි. WhatsApp Sound Stickers ඔබේ බ්‍රව්සරයේම FFmpeg WebAssembly සහ Web Audio API මගින් ආරක්ෂිතව ක්‍රියා කරයි.",
    seoBullets: [
      "512×512 H.264/AAC MP4 සහ සජීවී WebP (≤ 950 KB)",
      "48 kHz Opus OGG සහ 44.1 kHz MP3 ශ්‍රව්‍ය",
      "ඡායාරූප චලන + Chipmunk, Deep, Echo හඬ ප්‍රයෝග",
      "ලියාපදිංචිය නැත, පුද්ගලික ගොනු උඩුගත නොවේ",
    ],
    footerTagline:
      "ඔබේ බ්‍රව්සරය තුළම ස්ටිකර් කතා කරවන්න. පුද්ගලික දේශීය සැකසුම් සහ ලියාපදිංචියෙන් තොරය.",
    footerLocalBadge: "දේශීය බ්‍රව්සර් සැකසුම",
    footerProduct: "නිෂ්පාදනය",
    footerResources: "සම්පත්",
    footerAbout: "අප ගැන",
    footerContact: "සම්බන්ධ වන්න",
    footerLegal: "නීතිමය සහ පෞද්ගලිකත්වය",
    footerPrivacy: "පෞද්ගලිකත්ව ප්‍රතිපත්තිය",
    footerTerms: "සේවා නියමයන්",
    footerDisclaimerLink: "වියාචනය",
    footerCookies: "Cookie ප්‍රතිපත්තිය",
    footerCookieSettings: "Cookie සැකසුම්",
    footerDisclaimer:
      "ස්වාධීන වෙබ් මෙවලමකි. WhatsApp LLC හෝ Meta Platforms, Inc. සමඟ සම්බන්ධ නොවේ.",
    consentTitle: "පෞද්ගලිකත්ව සහ Cookie මනාපයන්",
    consentDesc:
      "ඔබේ ස්ටිකර් ගොනු බ්‍රව්සරය තුළම සකසනු ලැබේ. අත්‍යවශ්‍ය ගබඩා කිරීම සහ විකල්ප දැන්වීම් සඳහා Google Consent Mode v2 භාවිතා වේ.",
    consentEssential: "අත්‍යවශ්‍ය පමණයි",
    consentAcceptAll: "සියල්ල පිළිගන්න",
    specsBadge: "ගොනු ආකෘති සහ කාල සීමා",
    specsTitle: "සහාය දක්වන ආකෘති, සීමාවන් සහ ප්‍රතිදාන ගොනු",
    specsFullRefBtn: "සම්පූර්ණ Codec මාර්ගෝපදේශය",
    guidesBadge: "නිර්මාණ මගපෙන්වීම්",
    guidesTitle: "මාර්ගෝපදේශ, WebP සම්පීඩනය සහ ගැටළු විසඳුම්",
    guidesBrowseAll: "සියලු මාර්ගෝපදේශ බලන්න",
    guidesReadBtn: "කියවන්න",
    faqViewAllBtn: "සම්පූර්ණ ප්‍රශ්න හා පිළිතුරු",
    faqAskBtn: "ප්‍රශ්නයක් අසන්න",
  },
  hi: {
    metaTitle: "WhatsApp साउंड स्टिकर मेकर | अपने स्टिकर को बोलने दें.",
    metaDescription:
      "सीधे ब्राउज़र में फोटो, GIF और वीडियो से WhatsApp साउंड स्टिकर बनाएं। बिना साइन-अप 10 सेकंड तक आवाज़ या साउंड इफेक्ट जोड़ें।",
    navCreator: "क्रिएटर",
    navSounds: "साउंड लाइब्रेरी",
    navPoc: "कम्पैटिबिलिटी",
    navGuides: "गाइड",
    navFaq: "सवाल",
    navMakeCta: "स्टिकर बनाएं",
    languageLabel: "भाषा",
    heroBadge: "WHATSAPP साउंड स्टिकर • 0.4–10s क्लिप्स",
    heroTitlePre: "अपने ",
    heroTitleHighlight: "WHATSAPP स्टिकर्स",
    heroTitlePost: " को बोलने दें।",
    heroSubtitle:
      "अपनी पसंदीदा फोटो, GIF और वीडियो को आवाज़ वाले एनिमेटेड स्टिकर में बदलें। मज़ेदार साउंड जोड़ें या ब्राउज़र में ही अपनी आवाज़ रिकॉर्ड करें।",
    heroPrimaryCta: "साउंड स्टिकर बनाएं",
    heroSecondaryCta: "साउंड लाइब्रेरी देखें",
    trustNoSignup: "कोई WhatsApp लॉगिन या QR नहीं",
    trustPrivate: "प्राइवेट ब्राउज़र प्रोसेसिंग",
    trustGuide: "Android और iPhone गाइड",
    trustDuration: "5–10s ऑडियो सपोर्ट",
    studioBadge: "कोई WhatsApp लॉगिन नहीं • कोई QR स्कैन नहीं • 100% ब्राउज़र में",
    noLoginBannerTitle: "कोई WhatsApp लॉगिन नहीं, कोई अकाउंट कनेक्शन नहीं — अन्य टूल्स से अलग।",
    noLoginBannerDesc:
      "कभी QR कोड स्कैन न करें और न ही अपना WhatsApp सेशन जोड़ें — अपने ब्राउज़र में सुरक्षित रूप से बनाएं और एक्सपोर्ट करें।",
    studioTitleHighlight: "साउंड स्टिकर",
    studioTitleRest: "स्टूडियो",
    studioSubtitle:
      "किसी भी फोटो, GIF या छोटे वीडियो को साउंड इफेक्ट या वॉइस रिकॉर्डिंग के साथ जोड़ें और WhatsApp-रेडी फाइलें एक्सपोर्ट करें।",
    step1Title: "फोटो, GIF या वीडियो चुनें",
    dropTitle: "फाइल यहाँ ड्रॉप करें या चुनने के लिए टैप करें",
    dropSubtitle: "PNG, JPG, WebP, GIF, MP4, MOV, WebM • 100% आपके ब्राउज़र में",
    browseBtn: "फोटो, GIF या वीडियो चुनें",
    samplesHint: "या तैयार सैंपल स्टिकर आज़माएं",
    step2Title: "साउंड जोड़ें या आवाज़ रिकॉर्ड करें",
    step3Title: "मोशन, ऑडियो और स्टाइल सेट करें",
    motionLabel: "फोटो मोशन एनिमेशन",
    voiceLabel: "मज़ेदार वॉइस फ़िल्टर",
    lengthLabel: "लंबाई:",
    moreTweaks: "और सेटिंग्स (ट्रिम, वेवफॉर्म, कैप्शन, वॉल्यूम)",
    step4Title: "सिंक्ड प्रीव्यू",
    playBtn: "चलाएं",
    pauseBtn: "रोकें",
    restartBtn: "दोबारा चलाएं",
    step5Title: "एक्सपोर्ट और WhatsApp शेयर",
    buildBundleBtn: "साउंड स्टिकर बंडल बनाएं",
    remakeBtn: "दोबारा बनाएं",
    sendWhatsAppBtn: "WHATSAPP पर भेजें",
    extraFilesBtn: "सभी 5 फाइलें और तकनीकी जानकारी",
    examplesBadge: "रिएक्शन आइडियाज",
    examplesTitle: "तुरंत बनाने के लिए मज़ेदार स्टिकर आइडियाज",
    examplesCta: "इसे आज़माएं",
    howItWorksTitle: "3 आसान स्टेप्स में WhatsApp साउंड स्टिकर कैसे बनाएं",
    howSteps: [
      {
        title: "फोटो या वीडियो चुनें",
        desc: "कोई भी PNG, JPG, GIF, WebP या छोटा MP4 चुनें — या Ctrl+V से सीधे पेस्ट करें।",
      },
      {
        title: "साउंड और इफेक्ट जोड़ें",
        desc: "फ्री साउंड लाइब्रेरी से चुनें, MP3/WAV अपलोड करें या 10 सेकंड तक अपनी आवाज़ रिकॉर्ड करें।",
      },
      {
        title: "सिंक करें, एक्सपोर्ट करें और भेजें",
        desc: "FFmpeg WebAssembly आपके डिवाइस पर MP4, एनिमेटेड WebP (≤950 KB), OGG Opus, MP3 और cover.jpg तैयार करता है।",
      },
    ],
    compatBadge: "सही कम्पैटिबिलिटी जानकारी",
    compatibilityTitle: "WhatsApp कम्पैटिबिलिटी गाइड (Android, iPhone और डेस्कटॉप)",
    compatPocBtn: "कम्पैटिबिलिटी गाइड पढ़ें",
    compatCards: [
      {
        title: "Android Chrome / Edge",
        desc: "512×512 MP4 और WebP के लिए Web Share API सपोर्ट करता है। वेबसाइट Android ContentProvider नहीं चला सकतीं, इसलिए WhatsApp MP4 को वीडियो/GIF के रूप में लेता है।",
      },
      {
        title: "iPhone Safari (iOS)",
        desc: "Safari Share Sheet से MP4 और WebP शेयर कर सकते हैं। कस्टम UIPasteboard की सीमा के कारण Photos में सेव करके WhatsApp में इम्पोर्ट करें।",
      },
      {
        title: "डेस्कटॉप (Windows / macOS)",
        desc: "पूरा FFmpeg WebAssembly एडिटिंग, माइक रिकॉर्डिंग और सभी 5 फाइलों का तुरंत डाउनलोड — बिना QR पेयरिंग के।",
      },
    ],
    faqTitle: "अक्सर पूछे जाने वाले सवाल",
    faqItems: [
      {
        question: "मैं ब्राउज़र में WhatsApp साउंड स्टिकर कैसे बनाऊं?",
        answer:
          "स्टेप 1 में फोटो, GIF या वीडियो चुनें, स्टेप 2 में साउंड या आवाज़ जोड़ें, स्टेप 3 में मोशन और समय (0.4–10 सेकंड) सेट करें और एक्सपोर्ट करें।",
      },
      {
        question: "क्या कोई वेबसाइट सीधे WhatsApp में नेटिव साउंड स्टिकर भेज सकती है?",
        answer:
          "अपने आप नहीं। मोबाइल ब्राउज़र Android ContentProvider और iOS UIPasteboard का उपयोग नहीं कर सकते। आप Web Share से MP4/WebP भेज सकते हैं या चैनल फॉरवर्ड का उपयोग कर सकते हैं।",
      },
      {
        question: "कुछ स्टिकर 10 सेकंड और कुछ 5 सेकंड क्यों सपोर्ट करते हैं?",
        answer:
          "MP4 और OGG ऑडियो पूरे 10 सेकंड सपोर्ट करते हैं, जबकि कुछ WhatsApp एनिमेटेड स्टिकर ~5 सेकंड और 950 KB WebP तक सीमित होते हैं।",
      },
      {
        question: "क्या मेरी फोटो या आवाज़ सर्वर पर अपलोड होती है?",
        answer:
          "नहीं। सारी प्रोसेसिंग 100% आपके ब्राउज़र में होती है।",
      },
      {
        question: "कौन-कौन से फॉर्मेट एक्सपोर्ट होते हैं?",
        answer:
          "cover.jpg (512×512), audio.mp3, audio.ogg (Opus), sticker.mp4 और sticker.webp (≤ 950 KB)।",
      },
      {
        question: "क्या यह iPhone Safari, Android Chrome और PC पर चलता है?",
        answer:
          "हाँ, बिना किसी ऐप इंस्टॉल या QR कोड के सभी आधुनिक ब्राउज़र में चलता है।",
      },
    ],
    seoTitle: "ब्राउज़र-आधारित WhatsApp साउंड स्टिकर मेकर क्यों चुनें?",
    seoBody:
      "कई स्टिकर ऐप्स लॉगिन या प्राइवेट मीडिया अपलोड मांगते हैं। WhatsApp Sound Stickers आपके ब्राउज़र में ही FFmpeg WebAssembly और Web Audio API से सुरक्षित रूप से काम करता है।",
    seoBullets: [
      "512×512 H.264/AAC MP4 और एनिमेटेड WebP (≤ 950 KB)",
      "48 kHz Opus OGG और 44.1 kHz MP3 ऑडियो",
      "फोटो मोशन एनिमेशन + Chipmunk, Deep, Echo इफेक्ट्स",
      "कोई साइन-अप नहीं, कोई प्राइवेट अपलोड नहीं",
    ],
    footerTagline:
      "सीधे अपने ब्राउज़र में बोलने वाले स्टिकर बनाएं। प्राइवेट लोकल प्रोसेसिंग और ज़ीरो साइन-अप।",
    footerLocalBadge: "लोकल ब्राउज़र प्रोसेसिंग",
    footerProduct: "प्रोडक्ट",
    footerResources: "रिसोर्स",
    footerAbout: "हमारे बारे में",
    footerContact: "संपर्क करें",
    footerLegal: "कानूनी और गोपनीयता",
    footerPrivacy: "गोपनीयता नीति",
    footerTerms: "सेवा की शर्तें",
    footerDisclaimerLink: "अस्वीकरण",
    footerCookies: "कुकी नीति",
    footerCookieSettings: "कुकी सेटिंग्स",
    footerDisclaimer:
      "स्वतंत्र वेब टूल। WhatsApp LLC या Meta Platforms, Inc. से संबद्ध नहीं है।",
    consentTitle: "गोपनीयता और कुकी प्राथमिकताएं",
    consentDesc:
      "आपकी स्टिकर मीडिया फाइलें ब्राउज़र में लोकली प्रोसेस होती हैं। वैकल्पिक विश्लेषण और विज्ञापनों के लिए हम आवश्यक स्टोरेज और Google Consent Mode v2 का उपयोग करते हैं।",
    consentEssential: "केवल आवश्यक",
    consentAcceptAll: "सभी स्वीकार करें",
    specsBadge: "फॉर्मेट और कोडेक विवरण",
    specsTitle: "समर्थित मीडिया फॉर्मेट, समय सीमा और एक्सपोर्ट बंडल",
    specsFullRefBtn: "पूरी कोडेक गाइड देखें",
    guidesBadge: "क्रिएटर नॉलेज बेस",
    guidesTitle: "गाइड, WebP कम्प्रेशन और समस्या समाधान",
    guidesBrowseAll: "सभी गाइड देखें",
    guidesReadBtn: "गाइड पढ़ें",
    faqViewAllBtn: "पूरा FAQ और समाधान देखें",
    faqAskBtn: "सवाल पूछें",
  },
  ar: {
    metaTitle: "ملصقات واتساب بالصوت | اجعل ملصقاتك تتكلم.",
    metaDescription:
      "أنشئ ملصقات واتساب صوتية من الصور وملفات GIF والفيديو مباشرة في المتصفح. أضف مؤثرات صوتية أو سجل صوتك حتى 10 ثوانٍ مجاناً بدون تسجيل.",
    navCreator: "الصانع",
    navSounds: "مكتبة الأصوات",
    navPoc: "التوافق",
    navGuides: "الشروحات",
    navFaq: "الأسئلة",
    navMakeCta: "اصنع ملصقاً",
    languageLabel: "اللغة",
    heroBadge: "ملصقات واتساب بالصوت • مقاطع 0.4–10 ثوانٍ",
    heroTitlePre: "اجعل ",
    heroTitleHighlight: "ملصقات واتساب",
    heroTitlePost: " تتكلم.",
    heroSubtitle:
      "حوّل صورك وملفات GIF ومقاطع الفيديو المفضلة إلى ملصقات متحركة بالصوت. أضف أصواتاً مضحكة أو سجّل صوتك مباشرة في المتصفح.",
    heroPrimaryCta: "اصنع ملصقاً صوتياً",
    heroSecondaryCta: "استكشف مكتبة الأصوات",
    trustNoSignup: "بدون تسجيل دخول أو ربط واتساب",
    trustPrivate: "معالجة محلية خاصة",
    trustGuide: "دليل أندرويد وآيفون",
    trustDuration: "دعم صوت 5–10 ثوانٍ",
    studioBadge: "بدون تسجيل دخول واتساب • بدون مسح QR • 100% داخل متصفحك",
    noLoginBannerTitle: "لا يتطلب تسجيل دخول ولا ربط حساب واتساب — على عكس الأدوات الأخرى.",
    noLoginBannerDesc:
      "لا حاجة أبداً لمسح رموز QR أو ربط جلستك — أنشئ ملصقاتك وصدّر الملفات بأمان تام داخل متصفحك.",
    studioTitleHighlight: "استوديو الملصقات",
    studioTitleRest: "الصوتية",
    studioSubtitle:
      "ادمج أي صورة أو GIF أو فيديو قصير مع مؤثر صوتي أو تسجيل صوتي، وقص المقطع حتى 10 ثوانٍ وصدّر ملفات متوافقة مع واتساب.",
    step1Title: "اختر صورة أو GIF أو فيديو",
    dropTitle: "اسحب الملف هنا أو اضغط للاختيار",
    dropSubtitle: "يدعم PNG و JPG و WebP و GIF و MP4 و MOV و WebM • يعمل محلياً بالكامل",
    browseBtn: "اختر صورة أو GIF أو فيديو",
    samplesHint: "أو جرّب قالباً جاهزاً",
    step2Title: "أضف صوتاً أو سجّل صوتك",
    step3Title: "اضبط الحركة والصوت والشكل",
    motionLabel: "حركة الصورة",
    voiceLabel: "فلتر الصوت المضحك",
    lengthLabel: "المدة:",
    moreTweaks: "تعديلات إضافية (القص، النص، مستوى الصوت، الاقتصاص)",
    step4Title: "معاينة متزامنة",
    playBtn: "تشغيل",
    pauseBtn: "إيقاف",
    restartBtn: "إعادة",
    step5Title: "التصدير والمشاركة إلى واتساب",
    buildBundleBtn: "إنشاء حزمة الملصق الصوتي",
    remakeBtn: "إعادة الإنشاء",
    sendWhatsAppBtn: "إرسال إلى واتساب",
    extraFilesBtn: "الملفات الخمسة والتفاصيل التقنية",
    examplesBadge: "أفكار ملصقات",
    examplesTitle: "أفكار ملصقات صوتية جاهزة للتعديل",
    examplesCta: "جرّب هذا النمط",
    howItWorksTitle: "كيف تصنع ملصقات واتساب صوتية في 3 خطوات",
    howSteps: [
      {
        title: "اختر الصورة أو الفيديو",
        desc: "أضف أي صورة PNG أو JPG أو GIF أو WebP أو مقطع MP4 قصير — أو الصق الصورة مباشرة عبر Ctrl+V.",
      },
      {
        title: "أضف الصوت والمؤثرات",
        desc: "اختر من مكتبة الأصوات المجانية أو ارفع ملف MP3/WAV أو سجّل صوتك حتى 10 ثوانٍ.",
      },
      {
        title: "زامن وصدّر وشارك",
        desc: "ينتج FFmpeg WebAssembly ملفات MP4 و WebP متحرك (≤950 KB) و OGG Opus و MP3 و cover.jpg محلياً.",
      },
    ],
    compatBadge: "دليل التوافق الشفاف",
    compatibilityTitle: "دليل توافق واتساب (أندرويد وآيفون والكمبيوتر)",
    compatPocBtn: "اقرأ دليل التوافق",
    compatCards: [
      {
        title: "أندرويد (Chrome / Edge)",
        desc: "يدعم مشاركة ملفات MP4 و WebP بحجم 512×512 عبر Web Share API. لا يمكن للمواقع تشغيل ContentProvider أصلي لأندرويد، لذا يستقبل واتساب ملف MP4 كفيديو/GIF.",
      },
      {
        title: "آيفون (Safari iOS)",
        desc: "يدعم قائمة المشاركة في سفاري لملفات MP4 و WebP. احفظ الملف في الصور واستورده داخل منشئ الملصقات في واتساب.",
      },
      {
        title: "الكمبيوتر (Windows / macOS)",
        desc: "تحرير كامل عبر FFmpeg WebAssembly، تسجيل الميكروفون، وتنزيل فوري للملفات الخمسة بدون ربط QR.",
      },
    ],
    faqTitle: "الأسئلة الشائعة",
    faqItems: [
      {
        question: "كيف أصنع ملصق واتساب بالصوت في المتصفح؟",
        answer:
          "اختر صورة أو GIF أو فيديو في الخطوة 1، ثم أضف صوتاً أو سجّل صوتك في الخطوة 2، واضبط الحركة والمدة (0.4 إلى 10 ثوانٍ) في الخطوة 3 ثم صدّر الملفات.",
      },
      {
        question: "هل يستطيع موقع ويب إرسال ملصق صوتي أصلي تلقائياً إلى واتساب؟",
        answer:
          "ليس تلقائياً؛ لأن متصفحات الجوال تمنع الوصول إلى ContentProvider في أندرويد و UIPasteboard المخصص في آيفون. يمكنك مشاركة MP4/WebP عبر قائمة المشاركة أو استخدام خيار القناة.",
      },
      {
        question: "لماذا تدعم بعض الملصقات 10 ثوانٍ وأخرى 5 ثوانٍ؟",
        answer:
          "ملفات MP4 و OGG تدعم حتى 10 ثوانٍ، بينما تفرض بعض مسارات الملصقات المتحركة في واتساب حد ~5 ثوانٍ وحجم WebP أقل من 950 KB.",
      },
      {
        question: "هل يتم رفع صوري أو تسجيلاتي إلى الخادم؟",
        answer:
          "لا، جميع عمليات المعالجة والترميز تتم 100% محلياً داخل متصفحك.",
      },
      {
        question: "ما الصيغ التي يتم تصديرها؟",
        answer:
          "خمسة ملفات متزامنة: cover.jpg و audio.mp3 و audio.ogg و sticker.mp4 و sticker.webp متحرك (≤ 950 KB).",
      },
      {
        question: "هل يعمل على سفاري آيفون وكروم أندرويد والكمبيوتر؟",
        answer:
          "نعم، يعمل مباشرة في المتصفح بدون تثبيت أي تطبيق أو مسح رمز QR.",
      },
    ],
    seoTitle: "لماذا تستخدم صانع ملصقات واتساب الصوتية عبر المتصفح؟",
    seoBody:
      "تطلب العديد من التطبيقات تسجيل الدخول أو رفع ملفاتك الخاصة إلى خوادم خارجية. يعمل موقع WhatsApp Sound Stickers بالكامل داخل متصفحك باستخدام FFmpeg WebAssembly و Web Audio API و HTML5 Canvas.",
    seoBullets: [
      "ملفات MP4 H.264/AAC و WebP متحرك 512×512 (≤ 950 KB)",
      "صوت OGG Opus 48 kHz و MP3 ستيريو 44.1 kHz",
      "تحريك الصور الثابتة + فلاتر السنجاب والعميق والصدى",
      "بدون تسجيل إلزامي وبدون رفع الملفات الخاصة",
    ],
    footerTagline:
      "اجعل ملصقاتك تتكلم مباشرة في متصفحك. معالجة محلية خاصة بدون تسجيل وتوافق واضح.",
    footerLocalBadge: "معالجة محلية في المتصفح",
    footerProduct: "المنتج",
    footerResources: "المصادر",
    footerAbout: "من نحن",
    footerContact: "اتصل بنا",
    footerLegal: "القانون والخصوصية",
    footerPrivacy: "سياسة الخصوصية",
    footerTerms: "شروط الخدمة",
    footerDisclaimerLink: "إخلاء المسؤولية",
    footerCookies: "سياسة ملفات الارتباط",
    footerCookieSettings: "إعدادات ملفات الارتباط",
    footerDisclaimer:
      "أداة ويب مستقلة غير تابعة لشركة WhatsApp LLC أو Meta Platforms, Inc.",
    consentTitle: "تفضيلات الخصوصية وملفات الارتباط",
    consentDesc:
      "تُعالج ملفات الملصقات محلياً داخل متصفحك. نستخدم التخزين الأساسي ووضع الموافقة Google Consent Mode v2 للتحليلات والإعلانات الاختيارية.",
    consentEssential: "الأساسية فقط",
    consentAcceptAll: "قبول الكل",
    specsBadge: "مواصفات الصيغ والترميز",
    specsTitle: "الصيغ المدعومة، حدود المدة وحزمة التصدير",
    specsFullRefBtn: "المرجع الكامل للترميز",
    guidesBadge: "مكتبة الشروحات",
    guidesTitle: "أدلة الاستخدام وضغط WebP وحل المشكلات",
    guidesBrowseAll: "تصفح جميع الشروحات",
    guidesReadBtn: "اقرأ الدليل",
    faqViewAllBtn: "عرض كل الأسئلة والحلول",
    faqAskBtn: "أرسل سؤالاً",
  },
};

export function getDictionary(locale: LocaleCode): UiDictionary {
  return DICTIONARIES[locale] || DICTIONARIES.en;
}
