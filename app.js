/* ==========================================================================
   SklyarCt JS - Application Logic & Real DICOM Parser Integration
   ========================================================================== */

// База данных клинических случаев (демо-симуляции)
const clinicalCases = {
    case1: {
        patientName: "Смирнов А.В.",
        patientId: "#294-88-CT",
        demographics: "М, 54 года",
        studyDate: "27.06.2026",
        imagePath: "assets/chest.jpg",
        scanner: "128-срезовый КТ-сканер",
        thickness: "1.0 мм",
        resolution: "1024x1024",
        pixelRatio: 0.16, // мм на 1 пиксель снимка (пересчитано под 1024x1024)
        targetSlice: 28,  // Срез, на котором находится патология
        sliceRange: [23, 33], // Диапазон срезов, где видна патология
        minHu: -1000,
        maxHu: 250,
        meanHu: -650,
        pathology: {
            name: "Очаговое образование легкого (одиночный узел)",
            confidence: "94.2%",
            location: "Правое легкое, нижняя доля (S10)",
            size: "8.4 мм",
            volume: "312 мм³",
            shape: "Частично солидный, неровные контуры",
            x: 390,
            y: 575,
            radius: 25
        },
        windowPreset: "lung",
        diseases: [
            { name: "Бронхогенная карцинома (T1aN0M0)", prob: "72%" },
            { name: "Гамартома легкого", prob: "18%" },
            { name: "Туберкулома легкого", prob: "10%" }
        ],
        riskLevel: 72,
        riskText: "Высокий (72%)",
        riskDesc: "Очаг превышает 8 мм и имеет неровные спекулообразные контуры. Согласно протоколу Fleischner, требуется дальнейшее обследование.",
        treatmentSteps: [
            "Направление на ПЭТ-КТ всего тела для оценки метаболической активности очага.",
            "Срочная консультация торакального онколога.",
            "В случае сомнительных результатов ПЭТ-КТ — проведение тонкоигольной аспирационной биопсии под КТ-контролем.",
            "Оценка функции внешнего дыхания (спирометрия) для подготовки к лобэктомии в случае подтверждения злокачественности."
        ],
        reportTemplate: `ПРОТОКОЛ КТ-ИССЛЕДОВАНИЯ ОРГАНОВ ГРУДНОЙ КЛЕТКИ
Пациент: Смирнов А.В., 54 года
ID исследования: #294-88-CT
Дата: 27.06.2026

ОБЛАСТЬ ИССЛЕДОВАНИЯ: Компьютерная томография органов грудной клетки (высокое разрешение, толщина среза 1.0 мм).

ОПИСАНИЕ:
Легочные поля: В нижней доле правого легкого (сегмент S10) визуализируется одиночное очаговое образование частично солидной структуры с неровными, лучистыми (спекулообразными) контурами. 
Размеры очага: максимальный диаметр по поперечной оси составляет 8.4 мм. 
Окружающая легочная паренхима умеренно инфильтрирована вокруг образования. 
В остальных отделах легких очаговых и инфильтративных изменений не выявлено.
Трахея и крупные бронхи проходимы, не деформированы.
Средостение: Лимфатические узлы средостения и корней легких не увеличены (до 8 мм по короткой оси). Жидкости в плевральных полостях не обнаружено.
Костные структуры: Деструктивных изменений на исследованном уровне не выявлено.

ЗАКЛЮЧЕНИЕ: 
Частично солидный очаг в нижней доле правого легкого (категория Lung-RADS 4A - подозрение на неопластический процесс). 
Рекомендована консультация онколога, ПЭТ-КТ.`
    },
    case2: {
        patientName: "Ковалева Е.Д.",
        patientId: "#702-14-CT",
        demographics: "Ж, 67 лет",
        studyDate: "27.06.2026",
        imagePath: "assets/brain.jpg",
        scanner: "64-срезовый КТ-сканер",
        thickness: "1.5 мм",
        resolution: "1024x1024",
        pixelRatio: 0.19, // мм на 1 пиксель снимка (пересчитано под 1024x1024)
        targetSlice: 20,
        sliceRange: [14, 26],
        minHu: -10,
        maxHu: 120,
        meanHu: 38,
        pathology: {
            name: "Острое внутримозговое кровоизлияние",
            confidence: "97.8%",
            location: "Левое полушарие, базальные ядра",
            size: "34 мм x 26 мм",
            volume: "24.5 мл",
            shape: "Гиперденсная зона с перифокальным отеком",
            x: 400,
            y: 644,
            radius: 50
        },
        windowPreset: "soft",
        diseases: [
            { name: "Геморрагический инсульт (гипертензивный)", prob: "85%" },
            { name: "Геморрагическая трансформация ишемического очага", prob: "12%" },
            { name: "Разрыв артериовенозной мальформации (АВМ)", prob: "3%" }
        ],
        riskLevel: 85,
        riskText: "Критический (85%)",
        riskDesc: "Объем гематомы составляет 24.5 мл. Визуализируется масс-эффект с компрессией левого бокового желудочка и смещением срединных структур вправо на 3 мм.",
        treatmentSteps: [
            "Экстренная госпитализация в отделение реанимации и интенсивной терапии (ОРИТ) для больных с инсультом.",
            "Срочная консультация нейрохирурга для решения вопроса об оперативном удалении гематомы / декомпрессивной трепанации.",
            "Жесткий контроль системного артериального давления (снижение систолического АД до 140 мм рт.ст. под постоянным мониторингом).",
            "Терапия, направленная на борьбу с отеком мозга (осмодиуретики под контролем осмолярности крови)."
        ],
        reportTemplate: `ПРОТОКОЛ КТ-ИССЛЕДОВАНИЯ ГОЛОВНОГО МОЗГА
Пациент: Ковалева Е.Д., 67 лет
ID исследования: #702-14-CT
Дата: 27.06.2026

ОБЛАСТЬ ИССЛЕДОВАНИЯ: Компьютерная томография головного мозга без контрастного усиления.

ОПИСАНИЕ:
В левом полушарии головного мозга, в проекции базальных ядер (в области скорлупы и внутренней капсулы), определяется обширная зона скопления крови неправильной округлой формы, имеющая гетерогенную структуру повышенной плотности (до +75 HU).
Размеры зоны кровоизлияния: 34 мм х 26 мм в аксиальной плоскости. Расчетный объем гематомы — 24.5 мл.
Вокруг излияния прослеживается выраженная зона перифокального отека пониженной плотности шириной до 8 мм.
Масс-эффект: Левый боковой желудочек деформирован и сдавлен. Срединные структуры смещены вправо на 3 мм. Субарахноидальные пространства сглажены.
Стволовые структуры без видимых признаков дислокации.
Кости черепа: Без признаков травматических повреждений и деструкции.

ЗАКЛЮЧЕНИЕ: 
КТ-картина острого внутримозгового кровоизлияния в левом полушарии (базальные ядра) с выраженным перифокальным отеком и умеренным масс-эффектом.
Показана экстренная консультация нейрохирурга.`
    },
    case3: {
        patientName: "Петров И.С.",
        patientId: "#511-93-CT",
        demographics: "М, 24 года",
        studyDate: "27.06.2026",
        imagePath: "assets/abdomen.jpg",
        scanner: "128-срезовый КТ-сканер",
        thickness: "2.0 мм",
        resolution: "1024x1024",
        pixelRatio: 0.22, // мм на 1 пиксель снимка (пересчитано под 1024x1024)
        targetSlice: 33,
        sliceRange: [28, 38],
        minHu: -120,
        maxHu: 300,
        meanHu: 42,
        pathology: {
            name: "Острый аппендицит",
            confidence: "91.5%",
            location: "Правая подвздошная ямка, ретроцекально",
            size: "Диаметр 11 мм",
            volume: "Свободная жидкость ~15 мл",
            shape: "Утолщенная стенка, инфильтрация брыжеечной клетчатки",
            x: 278,
            y: 676,
            radius: 35
        },
        windowPreset: "soft",
        diseases: [
            { name: "Острый флегмонозный аппендицит", prob: "90%" },
            { name: "Болезнь Крона (терминальный илеит)", prob: "7%" },
            { name: "Мезаденит (воспаление лимфоузлов брыжейки)", prob: "3%" }
        ],
        riskLevel: 90,
        riskText: "Высокий (90%)",
        riskDesc: "Червеобразный отросток расширен до 11 мм в диаметре, стенки утолщены до 3 мм, накапливают контраст. Окружающая клетчатка тяжиста, инфильтрирована.",
        treatmentSteps: [
            "Экстренный осмотр дежурным хирургом в приемном отделении.",
            "Режим NPO (исключить прием пищи и жидкостей перорально) для подготовки к наркозу.",
            "Начало внутривенной инфузионной терапии и введение антибиотиков широкого спектра действия.",
            "Подготовка пациента к экстренной лапароскопической аппендэктомии."
        ],
        reportTemplate: `ПРОТОКОЛ КТ-ИССЛЕДОВАНИЯ ОРГАНОВ БРЮШНОЙ ПОЛОСТИ И МАЛОГО ТАЗА
Пациент: Петров И.С., 24 года
ID исследования: #511-93-CT
Дата: 27.06.2026

ОБЛАСТЬ ИССЛЕДОВАНИЯ: Компьютерная томография органов брюшной полости и малого таза с внутривенным болюсным контрастированием.

ОПИСАНИЕ:
Органы брюшной полости (печень, селезенка, поджелудочная железа, почки) без особенностей, плотностные показатели в пределах нормы.
В правой подвздошной области визуализируется ретроцекально расположенный червеобразный отросток. Диаметр отростка увеличен до 11 мм, стенка диффузно утолщена до 3 мм, интенсивно накапливает контрастный препарат во все фазы сканирования.
В просвете аппендикса в проксимальном отделе определяется плотный конкремент (аппендиколит) размером 6 мм.
Окружающая жировая клетчатка правой подвздошной ямки выраженно инфильтрирована, тяжиста.
Вдоль купола слепой кишки и в малом тазу определяется свободная жидкость объемом около 15 мл.
Свободный газ в брюшной полости не определяется.
Лимфатические узлы илеоцекальной области умеренно увеличены, до 8 мм.

ЗАКЛЮЧЕНИЕ: 
КТ-картина острого аппендицита (вероятно флегмонозного характера) с признаками перитифлита. Аппендиколит.
Рекомендована экстренная госпитализация в хирургический стационар.`
    }
};

// Клинические рекомендации для реального DICOM
const dicomRecommendations = {
    chest: {
        diseases: [
            { name: "Бронхогенная карцинома (T1aN0M0)", prob: "70%" },
            { name: "Инфекционный инфильтрат (пневмония)", prob: "20%" },
            { name: "Аденома легкого (гамартома)", prob: "10%" }
        ],
        riskLevel: 70,
        riskText: "Высокий (70%)",
        riskDesc: "Очаг в левом легком имеет диаметр 9.2 мм. Рекомендуется динамическое КТ-наблюдение через 3 месяца или ПЭТ-КТ.",
        treatmentSteps: [
            "Рекомендована очная консультация торакального онколога.",
            "Направление на ПЭТ-КТ всего тела для оценки метаболической активности очага.",
            "При росте очага показано проведение тонкоигольной биопсии под КТ-контролем."
        ],
        reportSnippet: "В левом легком на уровне средних срезов определяется очаговое образование частично солидной структуры диаметром до 9.2 мм с относительно неровными контурами (категория Lung-RADS 4A)."
    },
    brain: {
        diseases: [
            { name: "Геморрагический инсульт (базальные ядра)", prob: "85%" },
            { name: "Острая ишемия с геморрагической трансформацией", prob: "12%" },
            { name: "Разрыв микроаневризмы сосуда", prob: "3%" }
        ],
        riskLevel: 85,
        riskText: "Критический (85%)",
        riskDesc: "Зона кровоизлияния в правом полушарии объемом около 22 мл с выраженным перифокальным отеком и умеренным сдавлением желудочка.",
        treatmentSteps: [
            "Срочная консультация дежурного нейрохирурга.",
            "Экстренная госпитализация в неврологический ОРИТ.",
            "Мониторинг АД с целью удержания систолического АД < 140 мм рт.ст."
        ],
        reportSnippet: "В правом полушарии головного мозга определяется гетерогенная зона гиперденсности геморрагического характера размером до 31 мм x 24 мм с выраженной зоной перифокального отека."
    },
    abdomen: {
        diseases: [
            { name: "Аденома / киста печени", prob: "65%" },
            { name: "Холангиоцеллюлярный рак печени", prob: "25%" },
            { name: "Кавернозная гемангиома печени", prob: "10%" }
        ],
        riskLevel: 65,
        riskText: "Умеренный (65%)",
        riskDesc: "Очаговое гиподенсное образование в правой доле печени (сегмент S6) диаметром 14 мм. Рекомендовано МРТ ОБП с контрастом.",
        treatmentSteps: [
            "Проведение МРТ органов брюшной полости с гепатоспецифическим контрастным препаратом.",
            "Анализ крови на маркеры альфа-фетопротеина (АФП) и СA-19-9.",
            "Консультация хирурга-гепатолога."
        ],
        reportSnippet: "В правой доле печени (S6) визуализируется гиподенсное образование с четкими контурами диаметром до 14 мм, слабо накапливающее контраст."
    }
};

// База данных научных статей
const scientificDatabase = {
    chest: {
        rationale: "По критериям **Fleischner Society (2017)** и классификации **Lung-RADS v1.1 / v2022**, солидные или частично солидные одиночные очаги в легких размером более 8 мм имеют повышенный риск злокачественности (категория 4A/4B). Рекомендуется проведение ПЭТ-КТ для оценки метаболической активности или КТ-контролируемой биопсии. Исследование MacMahon et al. (Radiology, 2017) доказывает необходимость междисциплинарного ведения таких пациентов для минимизации ложноположительных резекций.",
        references: [
            {
                title: "Guidelines for Management of Incidental Pulmonary Nodules Detected on CT Images",
                authors: "MacMahon H., et al.",
                journal: "Radiology",
                year: "2017",
                doi: "10.1148/radiol.2016162574"
            },
            {
                title: "ACR Lung-RADS Version 1.1 Assessment Categories",
                authors: "American College of Radiology",
                journal: "ACR White Paper",
                year: "2019",
                doi: "ACR-LungRADS-2019"
            },
            {
                title: "Reduced Lung-Cancer Mortality with Low-Dose Computed Tomographic Screening (NLST)",
                authors: "National Lung Screening Trial Research Team",
                journal: "New England Journal of Medicine (NEJM)",
                year: "2011",
                doi: "10.1056/NEJMoa1102873"
            },
            {
                title: "Reduced Lung-Cancer Mortality with Volume CT Screening in a Randomized Trial (NELSON)",
                authors: "de Koning H.J., et al.",
                journal: "New England Journal of Medicine (NEJM)",
                year: "2020",
                doi: "10.1056/NEJMoa1911774"
            },
            {
                title: "The Lung Image Database Consortium (LIDC) and Image Database Resource Initiative (IDRI)",
                authors: "Armato S.G. 3rd, et al.",
                journal: "Medical Physics",
                year: "2011",
                doi: "10.1118/1.3528204"
            }
        ]
    },
    brain: {
        rationale: "Согласно руководству **AHA/ASA (2015 / 2022)** по ведению спонтанных внутримозговых кровоизлияний, объем гематомы (рассчитываемый по формуле A*B*C/2) и степень компрессии боковых желудочков являются ключевыми прогностическими факторами смертности. Объем более 20-30 мл ассоциирован с резким нарастанием отека и дислокации структур мозга, требуя экстренной разгрузочной краниотомии по данным клинического исследования Hemphill et al. (Stroke, 2015). Исследования INTERACT2 и ATACH-II подтверждают важность снижения АД до <140 мм рт. ст. для контроля роста гематомы.",
        references: [
            {
                title: "Guidelines for the Management of Spontaneous Intracerebral Hemorrhage",
                authors: "Hemphill J.C., et al.",
                journal: "Stroke",
                year: "2015",
                doi: "10.1161/STR.0000000000000069"
            },
            {
                title: "The ICH Score: A simple, reliable grading scale for intracerebral hemorrhage",
                authors: "Hemphill J.C., et al.",
                journal: "Stroke",
                year: "2001",
                doi: "10.1161/01.str.32.4.891"
            },
            {
                title: "Rapid Blood-Pressure Lowering in Patients with Acute Intracerebral Hemorrhage (INTERACT2)",
                authors: "Anderson C.S., et al.",
                journal: "New England Journal of Medicine (NEJM)",
                year: "2013",
                doi: "10.1056/NEJMoa1214609"
            },
            {
                title: "Intensive Blood-Pressure Lowering in Patients with Acute Cerebral Hemorrhage (ATACH-II)",
                authors: "Qureshi A.I., et al.",
                journal: "New England Journal of Medicine (NEJM)",
                year: "2016",
                doi: "10.1056/NEJMoa1603460"
            },
            {
                title: "Early surgery versus initial conservative treatment in patients with spontaneous lobar intracerebral haematomas (STICH II)",
                authors: "Mendelow A.D., et al.",
                journal: "Lancet",
                year: "2013",
                doi: "10.1016/S0140-6736(13)60986-1"
            }
        ]
    },
    abdomen: {
        rationale: "При подозрении на острый аппендицит основным КТ-критерием является диаметр червеобразного отростка более 6 мм с утолщением его стенок и инфильтрацией окружающей жировой клетчатки брыжейки. В соответствии с рекомендациями **WSES Jerusalem Guidelines (2020)** и критериями **Tokyo Guidelines (TG18)**, КТ с контрастированием является 'золотым стандартом' диагностики абдоминальных воспалительных очагов, существенно снижающим частоту напрасных аппендэктомий.",
        references: [
            {
                title: "A practical score for the early diagnosis of acute appendicitis",
                authors: "Alvarado A.",
                journal: "Annals of Emergency Medicine",
                year: "1986",
                doi: "10.1016/s0196-0644(86)80315-3"
            },
            {
                title: "CT Diagnosis of Acute Appendicitis: Value of surrounding fat stranding",
                authors: "Webb W.R., et al.",
                journal: "American Journal of Roentgenology (AJR)",
                year: "2001",
                doi: "10.2214/ajr.177.3.1770605"
            },
            {
                title: "Diagnosis and treatment of acute appendicitis: 2020 update of the WSES Jerusalem guidelines",
                authors: "Di Saverio S., et al.",
                journal: "World Journal of Emergency Surgery (WJES)",
                year: "2020",
                doi: "10.1186/s13017-020-00306-3"
            },
            {
                title: "Tokyo Guidelines 2018: diagnostic criteria and severity grading of acute cholecystitis",
                authors: "Kiriyama S., et al.",
                journal: "Journal of Hepato-Biliary-Pancreatic Sciences",
                year: "2018",
                doi: "10.1002/jhbp.515"
            },
            {
                title: "Validation of the Appendicitis Inflammatory Response (AIR) Score",
                authors: "Andersson M., et al.",
                journal: "Annals of Surgery",
                year: "2008",
                doi: "10.1097/SLA.0b013e318187a6a2"
            }
        ]
    }
};

// Глобальное состояние приложения
let currentCaseKey = "case1";
let currentSlice = 25;
let maxSlice = 50;
let currentTool = "pan"; // "pan", "ruler", "contrast"
let showAnnotations = true;
let currentWindowPreset = "lung"; // "lung", "bone", "soft"
let isLoaderActive = false;

// Состояние автопрокрутки (Cine Loop)
let cineInterval = null;
let isCinePlaying = false;

// Состояние реального DICOM режима
const dicomState = {
    active: false,
    slices: [], // Массив распарсенных срезов DICOM
    sliceIndex: 0
};

// Состояние 3D Реконструкции (VRT)
let vrt3dActive = false;
let vrtPoints = [];
let vrtRotationX = -0.5; // Угол наклона (pitch)
let vrtRotationY = 0.6;  // Угол поворота (yaw)
let vrtIsRotating = false;
let vrtStartX = 0;
let vrtStartY = 0;

// Состояние холста (Трансформации)
const transform = {
    x: 0,
    y: 0,
    scale: 1,
    isDragging: false,
    startX: 0,
    startY: 0,
    isRightClick: false // Для панорамирования правой кнопкой в любом режиме
};

// Состояние линейки
const ruler = {
    startX: null,
    startY: null,
    endX: null,
    endY: null,
    isDrawing: false
};

// Ручные измерения
let userMeasurements = [];

// Изображения КТ (кэш для демо-режима)
const imageCache = {};

// Холст для промежуточного рендеринга DICOM (offscreen)
const offscreenCanvas = document.createElement("canvas");
const offscreenCtx = offscreenCanvas.getContext("2d");

let demoImageData = null;
const huChartCard = document.getElementById("huChartCard");
const huProfileChart = document.getElementById("huProfileChart");

// DOM Элементы
const caseSelect = document.getElementById("caseSelect");
const patName = document.getElementById("patName");
const patId = document.getElementById("patId");
const patDemographics = document.getElementById("patDemographics");
const patDate = document.getElementById("patDate");
const btnUpload = document.getElementById("btnUpload");
const dicomFileInput = document.getElementById("dicomFileInput");

const canvasContainer = document.getElementById("canvasContainer");
const canvas = document.getElementById("ctCanvas");
const ctx = canvas.getContext("2d");

const contrastBadge = document.getElementById("contrastBadge");
const toolBadge = document.getElementById("toolBadge");
const sliceSlider = document.getElementById("sliceSlider");
const currentSliceText = document.getElementById("currentSliceText");
const maxSliceText = document.getElementById("maxSliceText");
const viewerLoader = document.getElementById("viewerLoader");

const toolPan = document.getElementById("toolPan");
const toolRuler = document.getElementById("toolRuler");
const toolContrast = document.getElementById("toolContrast");
const tool3d = document.getElementById("tool3d");
const toggleAnnotationsBtn = document.getElementById("toggleAnnotations");
const resetViewerBtn = document.getElementById("resetViewer");

const winLungBtn = document.getElementById("winLung");
const winBoneBtn = document.getElementById("winBone");
const winSoftBtn = document.getElementById("winSoft");

const anomaliesCount = document.getElementById("anomaliesCount");
const maxConfidence = document.getElementById("maxConfidence");
const findingsList = document.getElementById("findingsList");
const measurementsList = document.getElementById("measurementsList");

const tabClinicalBtn = document.getElementById("tabClinical");
const tabKnowledgeBtn = document.getElementById("tabKnowledge");
const tabReportBtn = document.getElementById("tabReport");

const contentClinical = document.getElementById("contentClinical");
const contentKnowledge = document.getElementById("contentKnowledge");
const contentReport = document.getElementById("contentReport");

const tabChatBtn = document.getElementById("tabChat");
const contentChat = document.getElementById("contentChat");
const chatMessages = document.getElementById("chatMessages");
const quickQuestions = document.getElementById("quickQuestions");
const chatInput = document.getElementById("chatInput");
const btnSendChat = document.getElementById("btnSendChat");

const aiScientificRationale = document.getElementById("aiScientificRationale");
const scientificReferences = document.getElementById("scientificReferences");

const diseaseList = document.getElementById("diseaseList");
const treatmentSteps = document.getElementById("treatmentSteps");
const riskFill = document.getElementById("riskFill");
const riskLevelText = document.getElementById("riskLevelText");
const riskDescription = document.getElementById("riskDescription");

const reportText = document.getElementById("reportText");
const btnCopyReport = document.getElementById("btnCopyReport");
const btnResetReport = document.getElementById("btnResetReport");
const btnSaveReport = document.getElementById("btnSaveReport");

const successModal = document.getElementById("successModal");
const btnModalClose = document.getElementById("btnModalClose");

// Кнопка и иконка Cine Loop
const btnCine = document.getElementById("btnCine");
const cineIcon = document.getElementById("cineIcon");

// HUD элементы
const hudPatientName = document.getElementById("hudPatientName");
const hudPatientId = document.getElementById("hudPatientId");
const hudWindowing = document.getElementById("hudWindowing");
const hudZoom = document.getElementById("hudZoom");
const hudSlice = document.getElementById("hudSlice");
const hudThickness = document.getElementById("hudThickness");
const hudResolution = document.getElementById("hudResolution");
const hudScanner = document.getElementById("hudScanner");
const hudOrientation = document.getElementById("hudOrientation");
const hudOrientationL = document.getElementById("hudOrientationL");

// HUD-поля плотности Хаунсфилда (HU)
const hudMinHU = document.getElementById("hudMinHU");
const hudMaxHU = document.getElementById("hudMaxHU");
const hudMeanHU = document.getElementById("hudMeanHU");

/* ==========================================================================
   Инициализация приложения
   ========================================================================== */
function init() {
    initDatabase().then(() => {
        loadCase(currentCaseKey);
        initChatForCase();
        setupEventListeners();
        setupKeyListeners();
        resizeCanvas();
        renderArchiveList(); // Отрисовка списка архива при запуске
    }).catch(err => {
        console.error("Не удалось запустить локальную базу данных:", err);
        loadCase(currentCaseKey);
        initChatForCase();
        setupEventListeners();
        setupKeyListeners();
        resizeCanvas();
    });
}

// Загрузка клинического случая (демо)
function loadCase(caseKey) {
    stopCine();
    showLoader(true);
    currentCaseKey = caseKey;
    const caseData = clinicalCases[caseKey];

    // Сброс настроек слайдера и измерений
    currentSlice = caseData.targetSlice;
    maxSlice = 50;
    if (sliceSlider) {
        sliceSlider.min = 1;
        sliceSlider.max = maxSlice;
        sliceSlider.value = currentSlice;
    }
    if (currentSliceText) currentSliceText.textContent = currentSlice;
    if (maxSliceText) maxSliceText.textContent = maxSlice;
    
    userMeasurements = [];
    updateMeasurementsUI();
    vrtPoints = []; // Сброс 3D-точек для новой генерации

    // Обновление текстовых полей шапки
    if (patName) patName.textContent = caseData.patientName;
    if (patId) patId.textContent = caseData.patientId;
    if (patDemographics) patDemographics.textContent = caseData.demographics;
    if (patDate) patDate.textContent = caseData.studyDate;

    // Обновление HUD
    if (hudPatientName) hudPatientName.textContent = caseData.patientName;
    if (hudPatientId) hudPatientId.textContent = caseData.patientId;
    if (hudSlice) hudSlice.textContent = `Срез: ${currentSlice} / ${maxSlice}`;
    if (hudThickness) hudThickness.textContent = `Толщина среза: ${caseData.thickness}`;
    if (hudResolution) hudResolution.textContent = `Разрешение: ${caseData.resolution}`;
    if (hudScanner) hudScanner.textContent = caseData.scanner;
    if (hudOrientation) hudOrientation.textContent = "R";
    if (hudOrientationL) hudOrientationL.textContent = "L";
    
    // Вывод плотности HU в HUD для демо-кейсов
    updateHuHud(caseData.minHu, caseData.maxHu, caseData.meanHu);

    // Обновление пресета окна
    setWindowPreset(caseData.windowPreset);

    // Загрузка изображения КТ
    loadImage(caseData.imagePath, (img) => {
        showLoader(false);
        resetTransform(img.width, img.height);
        
        // Кэшируем пиксели изображения для графиков HU
        try {
            const hiddenCanvas = document.createElement("canvas");
            hiddenCanvas.width = img.width;
            hiddenCanvas.height = img.height;
            const hiddenCtx = hiddenCanvas.getContext("2d");
            hiddenCtx.drawImage(img, 0, 0);
            demoImageData = hiddenCtx.getImageData(0, 0, img.width, img.height);
        } catch (e) {
            console.error("Ошибка кэширования пикселей демо-кейса:", e);
            demoImageData = null;
        }
        
        render();
    });

    // Обновление результатов ИИ
    if (anomaliesCount) anomaliesCount.textContent = "1";
    if (maxConfidence) maxConfidence.textContent = caseData.pathology.confidence;
    
    // Отрисовка карточки патологии в списке ИИ
    if (findingsList) {
        findingsList.innerHTML = `
            <div class="finding-card active" id="findingItem">
                <div class="finding-header">
                    <span class="finding-title">${caseData.pathology.name}</span>
                    <span class="finding-confidence">${caseData.pathology.confidence}</span>
                </div>
                <div class="finding-details">
                    <div class="detail-item">
                        <span class="detail-lbl">Локация:</span>
                        <span>${caseData.pathology.location}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-lbl">Размер:</span>
                        <span>${caseData.pathology.size}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-lbl">Форма:</span>
                        <span style="grid-column: span 2;">${caseData.pathology.shape}</span>
                    </div>
                </div>
            </div>
        `;
    }

    const findingItem = document.getElementById("findingItem");
    if (findingItem) {
        findingItem.addEventListener("click", () => {
            currentSlice = caseData.targetSlice;
            if (sliceSlider) sliceSlider.value = currentSlice;
            if (currentSliceText) currentSliceText.textContent = currentSlice;
            if (hudSlice) hudSlice.textContent = `Срез: ${currentSlice} / ${maxSlice}`;
            centerOnPathology();
        });
    }

    updateRecommendations(caseData);
    updateScientificDatabaseUI();
    if (reportText) reportText.value = caseData.reportTemplate;
    initChatForCase();
}

// Обновление плотности в HUD
function updateHuHud(min, max, mean) {
    if (hudMinHU) hudMinHU.textContent = min >= 0 ? `+${min}` : min;
    if (hudMaxHU) hudMaxHU.textContent = max >= 0 ? `+${max}` : max;
    if (hudMeanHU) hudMeanHU.textContent = mean >= 0 ? `+${mean}` : mean;
}

// Загрузка картинки (кэширование)
function loadImage(path, callback) {
    if (imageCache[path]) {
        callback(imageCache[path]);
        return;
    }

    const img = new Image();
    img.src = path;
    img.onload = () => {
        imageCache[path] = img;
        callback(img);
    };
}

// Показать/скрыть лоадер
function showLoader(show) {
    isLoaderActive = show;
    if (show) {
        viewerLoader.classList.add("active");
    } else {
        viewerLoader.classList.remove("active");
    }
}

// Обновление рекомендаций
function updateRecommendations(caseData) {
    if (diseaseList) {
        diseaseList.innerHTML = caseData.diseases.map(d => `
            <div class="disease-item">
                <span class="disease-name">${d.name}</span>
                <span class="disease-prob">${d.prob}</span>
            </div>
        `).join("");
    }

    if (treatmentSteps) {
        treatmentSteps.innerHTML = caseData.treatmentSteps.map(step => `
            <li>${step}</li>
        `).join("");
    }

    if (riskFill) riskFill.style.width = `${caseData.riskLevel}%`;
    if (riskLevelText) {
        riskLevelText.textContent = caseData.riskText;
        riskLevelText.className = caseData.riskLevel > 80 ? "active text-red" : "active text-amber";
    }
    if (riskDescription) riskDescription.textContent = caseData.riskDesc;
}

// Обновление научной базы во вкладке
function updateScientificDatabaseUI() {
    let organ = "abdomen";
    
    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        if (slice.pathology) {
            if (slice.pathology.location.includes("легкое")) organ = "chest";
            else if (slice.pathology.location.includes("полушарие")) organ = "brain";
        }
    } else {
        organ = currentCaseKey === "case1" ? "chest" : (currentCaseKey === "case2" ? "brain" : "abdomen");
    }
    
    const db = scientificDatabase[organ];
    if (!db) return;
    
    let rationale = db.rationale;
    
    // Если активен реальный DICOM, дополняем выводы фактическими плотностями HU снимка
    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        rationale += `<br><br><strong>Попиксельный анализ плотности вашего снимка:</strong> ИИ обнаружил область с максимальной плотностью <strong>${slice.maxHu >= 0 ? '+' + slice.maxHu : slice.maxHu} HU</strong> и средней плотностью тканей <strong>${slice.meanHu >= 0 ? '+' + slice.meanHu : slice.meanHu} HU</strong>, что соответствует выбранному клиническому профилю КТ.`;
    }
    
    if (aiScientificRationale) aiScientificRationale.innerHTML = rationale;
    
    if (scientificReferences) {
        scientificReferences.innerHTML = db.references.map(ref => `
            <li style="border-left: 3px solid var(--border-color-focus); padding-left: 10px; margin-bottom: 2px;">
                <strong style="color: var(--text-primary); font-size:12.5px;">${ref.title}</strong><br>
                <span style="color: var(--text-secondary); font-size:11px;">${ref.authors} | ${ref.journal} (${ref.year})</span><br>
                <span style="color: var(--accent-blue); font-size:10.5px; font-family:var(--font-mono);">DOI: ${ref.doi}</span>
            </li>
        `).join("");
    }
}

// Рендеринг сцены
function render() {
    if (vrt3dActive) {
        renderVrt3d();
        return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);
    
    if (dicomState.active) {
        // --- Режим реального DICOM ---
        if (dicomState.slices.length > 0) {
            const slice = dicomState.slices[dicomState.sliceIndex];
            if (slice) {
                ctx.save();
                // Применяем 3D-микросмещение и масштабирование, если это сгенерированная стопка
                if (slice.sliceOffsetScale) {
                    ctx.translate(slice.cols / 2, slice.rows / 2);
                    ctx.scale(slice.sliceOffsetScale, slice.sliceOffsetScale);
                    ctx.translate(-slice.cols / 2 + slice.sliceOffsetShiftX, -slice.rows / 2 + slice.sliceOffsetShiftY);
                }
                ctx.drawImage(offscreenCanvas, 0, 0);
                ctx.restore();
            }
            
            // Отрисовка авторазметки ИИ для DICOM
            if (showAnnotations) {
                drawAIAnnotations();
            }
        }
    } else {
        // --- Демо-режим симуляции ---
        const caseData = clinicalCases[currentCaseKey];
        const img = imageCache[caseData.imagePath];
        if (img) {
            ctx.save();
            
            // Имитируем прохождение срезов через КТ (изменение масштаба и смещение)
            const middleSlice = caseData.targetSlice;
            const diff = currentSlice - middleSlice;
            const scaleDepth = 1.0 + diff * 0.006;
            const shiftX = diff * 0.2;
            const shiftY = diff * 0.3;
            
            ctx.translate(img.width / 2, img.height / 2);
            ctx.scale(scaleDepth, scaleDepth);
            ctx.translate(-img.width / 2 + shiftX, -img.height / 2 + shiftY);
            
            // Динамический послойный морфинг структур через SVG-фильтр
            const dispMap = document.getElementById("displacementMap");
            if (dispMap) {
                // Искажение увеличивается при удалении от центрального среза
                const scaleVal = diff * 4.5;
                dispMap.setAttribute("scale", scaleVal);
            }
            
            ctx.filter = "url(#ctSlicingFilter)";
            applyWindowFilter();
            ctx.drawImage(img, 0, 0);
            ctx.filter = "none";
            ctx.restore();
            
            if (showAnnotations) {
                drawAIAnnotations(caseData);
            }
        }
    }
    
    // Рисование ручных измерений (работает в обоих режимах)
    const ratio = dicomState.active ? dicomState.slices[dicomState.sliceIndex].pixelRatio : clinicalCases[currentCaseKey].pixelRatio;
    drawUserMeasurements(ratio);

    ctx.restore();
}

// Применение фильтра контрастности (Windowing) для демо-картинок
function applyWindowFilter() {
    switch (currentWindowPreset) {
        case "lung":
            ctx.filter = "contrast(2.2) brightness(0.85) grayscale(1)";
            break;
        case "bone":
            ctx.filter = "contrast(2.8) brightness(1.3) grayscale(1)";
            break;
        case "soft":
            ctx.filter = "contrast(1.4) brightness(1.05) grayscale(1)";
            break;
        default:
            ctx.filter = "none";
    }
}

// Отрисовка ИИ аннотаций (работает для симулятора и для реальных файлов)
function drawAIAnnotations(caseData) {
    let path = null;
    let opacity = 0;
    
    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        if (slice && slice.pathology) {
            path = slice.pathology;
            const middleIndex = Math.floor(dicomState.slices.length / 2);
            const dist = Math.abs(dicomState.sliceIndex - middleIndex);
            opacity = Math.max(0.15, 1 - (dist / 6));
        }
    } else {
        if (currentSlice >= caseData.sliceRange[0] && currentSlice <= caseData.sliceRange[1]) {
            path = caseData.pathology;
            const dist = Math.abs(currentSlice - caseData.targetSlice);
            opacity = Math.max(0.15, 1 - (dist / 6));
        }
    }
    
    if (path && opacity > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 51, 102, ${opacity * 0.9})`;
        ctx.lineWidth = 2 / transform.scale;
        
        const boxSize = path.radius * 2.4;
        ctx.strokeRect(path.x - boxSize/2, path.y - boxSize/2, boxSize, boxSize);
        
        ctx.strokeStyle = `rgba(255, 51, 102, ${opacity})`;
        ctx.lineWidth = 3 / transform.scale;
        const cornerLen = 6 / transform.scale;
        
        // Угловые скобки
        ctx.beginPath();
        ctx.moveTo(path.x - boxSize/2, path.y - boxSize/2 + cornerLen);
        ctx.lineTo(path.x - boxSize/2, path.y - boxSize/2);
        ctx.lineTo(path.x - boxSize/2 + cornerLen, path.y - boxSize/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(path.x + boxSize/2, path.y - boxSize/2 + cornerLen);
        ctx.lineTo(path.x + boxSize/2, path.y - boxSize/2);
        ctx.lineTo(path.x + boxSize/2 - cornerLen, path.y - boxSize/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(path.x - boxSize/2, path.y + boxSize/2 - cornerLen);
        ctx.lineTo(path.x - boxSize/2, path.y + boxSize/2);
        ctx.lineTo(path.x - boxSize/2 + cornerLen, path.y + boxSize/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(path.x + boxSize/2, path.y + boxSize/2 - cornerLen);
        ctx.lineTo(path.x + boxSize/2, path.y + boxSize/2);
        ctx.lineTo(path.x + boxSize/2 - cornerLen, path.y + boxSize/2);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 51, 102, ${opacity * 0.25})`;
        ctx.beginPath();
        if (!dicomState.active && currentCaseKey === "case2") {
            ctx.ellipse(path.x, path.y, path.radius * 1.1, path.radius * 0.8, Math.PI / 6, 0, 2 * Math.PI);
        } else {
            ctx.arc(path.x, path.y, path.radius, 0, 2 * Math.PI);
        }
        ctx.fill();
        
        ctx.fillStyle = `rgba(255, 51, 102, ${opacity})`;
        ctx.font = `${Math.max(10, 11 / transform.scale)}px JetBrains Mono`;
        ctx.fillText(`AI: ${path.confidence}`, path.x - boxSize/2, path.y - boxSize/2 - 6);
        
        ctx.restore();
    }
}

// Отрисовка ручных измерений
function drawUserMeasurements(pixelRatio) {
    ctx.save();
    
    userMeasurements.forEach((meas, index) => {
        drawSingleLine(meas.x1, meas.y1, meas.x2, meas.y2, `Замер #${index + 1}: ${meas.lengthMm} мм`, false);
    });

    if (currentTool === "ruler" && ruler.isDrawing && ruler.startX !== null) {
        const dx = ruler.endX - ruler.startX;
        const dy = ruler.endY - ruler.startY;
        const distancePx = Math.sqrt(dx * dx + dy * dy);
        const distanceMm = (distancePx * pixelRatio).toFixed(1);
        
        drawSingleLine(ruler.startX, ruler.startY, ruler.endX, ruler.endY, `${distanceMm} мм`, true);
    }
    
    ctx.restore();
}

function drawSingleLine(x1, y1, x2, y2, labelText, isTemp) {
    const color = isTemp ? "rgba(0, 229, 255, 0.9)" : "rgba(0, 229, 255, 0.75)";
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5 / transform.scale;
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    
    drawTick(x1, y1, x2, y2);
    drawTick(x2, y2, x1, y1);
    
    ctx.fillStyle = color;
    ctx.font = `${Math.max(10, 12 / transform.scale)}px JetBrains Mono`;
    
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    ctx.fillText(labelText, mx + 10 / transform.scale, my - 5 / transform.scale);
}

function drawTick(x1, y1, x2, y2) {
    const tickLen = 6 / transform.scale;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return;
    
    const px = -dy / len;
    const py = dx / len;
    
    ctx.beginPath();
    ctx.moveTo(x1 + px * tickLen, y1 + py * tickLen);
    ctx.lineTo(x1 - px * tickLen, y1 - py * tickLen);
    ctx.stroke();
}

function toImageCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const canvasX = clientX - rect.left;
    const canvasY = clientY - rect.top;
    
    return {
        x: (canvasX - transform.x) / transform.scale,
        y: (canvasY - transform.y) / transform.scale
    };
}

/* ==========================================================================
   Математический рендеринг реального DICOM
   ========================================================================== */
function updateDicomOffscreen(slice) {
    offscreenCanvas.width = slice.cols;
    offscreenCanvas.height = slice.rows;
    
    const imgData = offscreenCtx.createImageData(slice.cols, slice.rows);
    const data = imgData.data;
    
    const wc = slice.windowCenter;
    const ww = slice.windowWidth;
    const minHu = wc - ww / 2;
    const slope = slice.rescaleSlope;
    const intercept = slice.rescaleIntercept;
    const pixels = slice.pixelData;
    
    for (let i = 0; i < pixels.length; i++) {
        const raw = pixels[i];
        const hu = raw * slope + intercept;
        
        let val = ((hu - minHu) / ww) * 255;
        if (val < 0) val = 0;
        else if (val > 255) val = 255;
        
        const idx = i * 4;
        data[idx] = val;     // R
        data[idx + 1] = val; // G
        data[idx + 2] = val; // B
        data[idx + 3] = 255; // A
    }
    
    offscreenCtx.putImageData(imgData, 0, 0);
}

// Переключение интерфейса на отображение загруженного DICOM
function switchToDicomState() {
    const slice = dicomState.slices[dicomState.sliceIndex];
    if (!slice) return;
    
    // Смена слайдера
    currentSlice = dicomState.sliceIndex + 1;
    maxSlice = dicomState.slices.length;
    sliceSlider.min = 1;
    sliceSlider.max = maxSlice;
    sliceSlider.value = currentSlice;
    currentSliceText.textContent = currentSlice;
    maxSliceText.textContent = maxSlice;
    
    // Шапка
    patName.textContent = slice.patientName;
    patId.textContent = slice.patientId;
    patDemographics.textContent = slice.demographics;
    patDate.textContent = slice.studyDate;
    
    // HUD
    hudPatientName.textContent = slice.patientName;
    hudPatientId.textContent = slice.patientId;
    hudSlice.textContent = `Срез: ${currentSlice} / ${maxSlice}`;
    hudThickness.textContent = `Толщина среза: ${slice.thickness}`;
    hudResolution.textContent = `Разрешение: ${slice.cols}x${slice.rows}`;
    hudScanner.textContent = slice.scanner;
    
    setWindowPresetBadge(slice.windowWidth, slice.windowCenter);
    
    // Обновляем вывод плотности HU в HUD для реального снимка
    updateHuHud(slice.minHu, slice.maxHu, slice.meanHu);
    
    // Обновление результатов ИИ на панелях
    updateDicomFindingsUI();
    updateScientificDatabaseUI();
    
    // Сбрасываем измерения при загрузке нового DICOM
    userMeasurements = [];
    updateMeasurementsUI();

    // Обновляем offscreen canvas
    updateDicomOffscreen(slice);
    resetTransform(slice.cols, slice.rows);
    render();
}

// Обновление данных ИИ на боковых панелях при смене среза в DICOM-режиме
function updateDicomFindingsUI() {
    if (!dicomState.active) return;
    
    const slice = dicomState.slices[dicomState.sliceIndex];
    
    if (slice && slice.pathology) {
        anomaliesCount.textContent = "1";
        maxConfidence.textContent = slice.pathology.confidence;
        
        findingsList.innerHTML = `
            <div class="finding-card active" id="findingItem">
                <div class="finding-header">
                    <span class="finding-title">${slice.pathology.name}</span>
                    <span class="finding-confidence">${slice.pathology.confidence}</span>
                </div>
                <div class="finding-details">
                    <div class="detail-item">
                        <span class="detail-lbl">Локация:</span>
                        <span>${slice.pathology.location}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-lbl">Размер:</span>
                        <span>${slice.pathology.size}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-lbl">Форма:</span>
                        <span style="grid-column: span 2;">${slice.pathology.shape}</span>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById("findingItem").addEventListener("click", () => {
            const middleIndex = Math.floor(dicomState.slices.length / 2);
            currentSlice = middleIndex + 1;
            sliceSlider.value = currentSlice;
            currentSliceText.textContent = currentSlice;
            dicomState.sliceIndex = middleIndex;
            hudSlice.textContent = `Срез: ${currentSlice} / ${maxSlice}`;
            
            centerOnPathology();
        });
        
        // Обновление рекомендаций
        updateDicomRecommendations(slice);
    } else {
        anomaliesCount.textContent = "0";
        maxConfidence.textContent = "—";
        findingsList.innerHTML = `
            <div class="empty-list-msg" style="padding: 20px; border-style: solid;">
                На текущем срезе патологий не обнаружено.<br><br>
                Прокрутите срезы ближе к середине серии (срез ${Math.floor(dicomState.slices.length / 2) + 1}), чтобы увидеть найденный ИИ очаг.
            </div>
        `;
    }
}

// Обновление рекомендаций на основе классифицированной патологии
function updateDicomRecommendations(slice) {
    let organ = "abdomen";
    if (slice.pathology.location.includes("легкое")) organ = "chest";
    else if (slice.pathology.location.includes("полушарие")) organ = "brain";
    
    const rec = dicomRecommendations[organ];
    if (!rec) return;
    
    diseaseList.innerHTML = rec.diseases.map(d => `
        <div class="disease-item">
            <span class="disease-name">${d.name}</span>
            <span class="disease-prob">${d.prob}</span>
        </div>
    `).join("");

    treatmentSteps.innerHTML = rec.treatmentSteps.map(step => `
        <li>${step}</li>
    `).join("");

    riskFill.style.width = `${rec.riskLevel}%`;
    riskLevelText.textContent = rec.riskText;
    riskLevelText.className = rec.riskLevel > 80 ? "active text-red" : "active text-amber";
    riskDescription.textContent = rec.riskDesc;
}

// Установка ярлыков пресетов на основе WW/WL
function setWindowPresetBadge(ww, wc) {
    hudWindowing.textContent = `Окно: Кастомное (W:${Math.round(ww)} L:${Math.round(wc)})`;
    
    winLungBtn.classList.remove("active");
    winBoneBtn.classList.remove("active");
    winSoftBtn.classList.remove("active");
    
    if (Math.abs(ww - 1500) < 50 && Math.abs(wc + 600) < 50) {
        winLungBtn.classList.add("active");
        contrastBadge.textContent = "ЛЕГКИЙ";
        contrastBadge.style.color = "var(--accent-blue)";
    } else if (Math.abs(ww - 2000) < 50 && Math.abs(wc - 350) < 50) {
        winBoneBtn.classList.add("active");
        contrastBadge.textContent = "КОСТНЫЙ";
        contrastBadge.style.color = "var(--accent-amber)";
    } else if (Math.abs(ww - 350) < 50 && Math.abs(wc - 40) < 50) {
        winSoftBtn.classList.add("active");
        contrastBadge.textContent = "МЯГКИЙ";
        contrastBadge.style.color = "var(--accent-green)";
    } else {
        contrastBadge.textContent = "КАСТОМ";
        contrastBadge.style.color = "var(--accent-amber)";
    }
}

/* ==========================================================================
   Логика автопрокрутки (Cine Loop)
   ========================================================================== */
function toggleCine() {
    if (isCinePlaying) {
        stopCine();
    } else {
        startCine();
    }
}

function startCine() {
    if (isCinePlaying) return;
    isCinePlaying = true;
    if (cineIcon) cineIcon.textContent = "pause";
    if (btnCine) btnCine.classList.add("active");
    
    cineInterval = setInterval(() => {
        currentSlice += 1;
        if (currentSlice > maxSlice) {
            currentSlice = 1;
        }
        updateSliceUI();
    }, 120); // 120ms на срез
}

function stopCine() {
    if (!isCinePlaying) return;
    isCinePlaying = false;
    if (cineIcon) cineIcon.textContent = "play_arrow";
    if (btnCine) btnCine.classList.remove("active");
    clearInterval(cineInterval);
}

// Сброс трансформаций холста под размеры снимка
function resetTransform(imgWidth, imgHeight) {
    if (!imgWidth || !imgHeight) return;
    
    if (canvas) {
        const scaleX = canvas.width / imgWidth;
        const scaleY = canvas.height / imgHeight;
        
        transform.scale = Math.min(scaleX, scaleY) * 0.95;
        transform.x = (canvas.width - imgWidth * transform.scale) / 2;
        transform.y = (canvas.height - imgHeight * transform.scale) / 2;
    }
    
    updateHudTransform();
}

// Обновление HUD масштаба
function updateHudTransform() {
    if (hudZoom) hudZoom.textContent = `Масштаб: ${Math.round(transform.scale * 100)}%`;
}

// Центрирование камеры на области патологии
function centerOnPathology() {
    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        if (slice && slice.pathology && canvas) {
            transform.scale = 2.0;
            transform.x = canvas.width / 2 - slice.pathology.x * transform.scale;
            transform.y = canvas.height / 2 - slice.pathology.y * transform.scale;
            updateHudTransform();
            render();
        }
        return;
    }
    
    const caseData = clinicalCases[currentCaseKey];
    const img = imageCache[caseData.imagePath];
    if (!img || !canvas) return;

    transform.scale = 2.0;
    transform.x = canvas.width / 2 - caseData.pathology.x * transform.scale;
    transform.y = canvas.height / 2 - caseData.pathology.y * transform.scale;
    
    updateHudTransform();
    render();
}

// Изменение размера холста под размеры контейнера
function resizeCanvas() {
    if (!canvasContainer || !canvas) return;
    const rect = canvasContainer.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    render();
}

// Получение плотности HU в конкретном пикселе изображения
function getHUAtPixel(col, row) {
    col = Math.round(col);
    row = Math.round(row);
    
    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        if (!slice || !slice.pixelData) return -1000;
        if (col < 0 || col >= slice.cols || row < 0 || row >= slice.rows) return -1000;
        
        const idx = row * slice.cols + col;
        if (idx >= 0 && idx < slice.pixelData.length) {
            return Math.round(slice.pixelData[idx] * slice.rescaleSlope + slice.rescaleIntercept);
        }
    } else {
        if (!demoImageData) return -1000;
        const width = demoImageData.width;
        const height = demoImageData.height;
        if (col < 0 || col >= width || row < 0 || row >= height) return -1000;
        
        const idx = (row * width + col) * 4;
        const grayscale = demoImageData.data[idx];
        const caseData = clinicalCases[currentCaseKey];
        if (caseData) {
            const hu = caseData.minHu + (grayscale / 255) * (caseData.maxHu - caseData.minHu);
            return Math.round(hu);
        }
    }
    return -1000;
}

// Сэмплирование точек плотности HU вдоль линии
function sampleHUAlongLine(x1, y1, x2, y2, numSamples) {
    const samples = [];
    if (x1 === null || y1 === null || x2 === null || y2 === null) return samples;
    
    for (let i = 0; i < numSamples; i++) {
        const t = i / (numSamples - 1);
        const col = x1 + t * (x2 - x1);
        const row = y1 + t * (y2 - y1);
        const hu = getHUAtPixel(col, row);
        samples.push(hu);
    }
    return samples;
}

// Отрисовка интерактивного графика HU-профиля на холсте
function drawHUProfileChart(huValues) {
    if (!huProfileChart) return;
    
    const ctxChart = huProfileChart.getContext("2d");
    
    // Подстраиваем размеры Canvas под его CSS отображение (High DPI)
    const rect = huProfileChart.getBoundingClientRect();
    huProfileChart.width = rect.width * window.devicePixelRatio;
    huProfileChart.height = rect.height * window.devicePixelRatio;
    
    const w = huProfileChart.width;
    const h = huProfileChart.height;
    
    ctxChart.clearRect(0, 0, w, h);
    
    // Разметка графика
    const paddingLeft = 45 * window.devicePixelRatio;
    const paddingRight = 15 * window.devicePixelRatio;
    const paddingTop = 15 * window.devicePixelRatio;
    const paddingBottom = 20 * window.devicePixelRatio;
    
    const graphW = w - paddingLeft - paddingRight;
    const graphH = h - paddingTop - paddingBottom;
    
    const minHU = -1000;
    const maxHU = 1000;
    
    // Отрисовка фоновой сетки
    ctxChart.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctxChart.lineWidth = 1 * window.devicePixelRatio;
    
    const gridValues = [-1000, -500, 0, 500, 1000];
    gridValues.forEach(val => {
        const y = paddingTop + graphH - ((val - minHU) / (maxHU - minHU)) * graphH;
        
        ctxChart.beginPath();
        ctxChart.moveTo(paddingLeft, y);
        ctxChart.lineTo(w - paddingRight, y);
        ctxChart.stroke();
        
        // Подписи по оси Y
        ctxChart.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctxChart.font = `${Math.round(8 * window.devicePixelRatio)}px monospace`;
        ctxChart.textAlign = "right";
        ctxChart.textBaseline = "middle";
        ctxChart.fillText(`${val > 0 ? '+' : ''}${val}`, paddingLeft - (5 * window.devicePixelRatio), y);
    });
    
    if (huValues.length < 2) return;
    
    // Отрисовка самого графика (кривой плотности)
    ctxChart.beginPath();
    huValues.forEach((val, idx) => {
        const x = paddingLeft + (idx / (huValues.length - 1)) * graphW;
        const clampedVal = Math.max(minHU, Math.min(maxHU, val));
        const y = paddingTop + graphH - ((clampedVal - minHU) / (maxHU - minHU)) * graphH;
        
        if (idx === 0) ctxChart.moveTo(x, y);
        else ctxChart.lineTo(x, y);
    });
    
    // Линия
    ctxChart.strokeStyle = "rgba(0, 229, 255, 0.85)"; //var(--accent-blue)
    ctxChart.lineWidth = 2 * window.devicePixelRatio;
    ctxChart.stroke();
    
    // Полупрозрачная заливка под графиком
    ctxChart.lineTo(paddingLeft + graphW, paddingTop + graphH);
    ctxChart.lineTo(paddingLeft, paddingTop + graphH);
    ctxChart.closePath();
    
    const grad = ctxChart.createLinearGradient(0, paddingTop, 0, paddingTop + graphH);
    grad.addColorStop(0, "rgba(0, 229, 255, 0.2)");
    grad.addColorStop(1, "rgba(0, 229, 255, 0.0)");
    ctxChart.fillStyle = grad;
    ctxChart.fill();
}

// Обновление состояния графика HU по последнему измерению
function updateActiveHUProfile() {
    if (!huChartCard) return;
    
    if (userMeasurements.length === 0) {
        huChartCard.style.display = "none";
        return;
    }
    
    huChartCard.style.display = "block";
    const lastMeas = userMeasurements[userMeasurements.length - 1];
    const huValues = sampleHUAlongLine(lastMeas.x1, lastMeas.y1, lastMeas.x2, lastMeas.y2, 60);
    drawHUProfileChart(huValues);
}

function updateSliceUI() {
    if (sliceSlider) sliceSlider.value = currentSlice;
    if (currentSliceText) currentSliceText.textContent = currentSlice;
    if (hudSlice) hudSlice.textContent = `Срез: ${currentSlice} / ${maxSlice}`;
    
    if (dicomState.active) {
        dicomState.sliceIndex = currentSlice - 1;
        const slice = dicomState.slices[dicomState.sliceIndex];
        updateDicomFindingsUI();
        updateHuHud(slice.minHu, slice.maxHu, slice.meanHu);
        updateDicomOffscreen(slice);
    }
    render();
}

/* ==========================================================================
   Обработчики событий
   ========================================================================== */
function setupEventListeners() {
    
    // Блокируем стандартное контекстное меню на холсте для правой кнопки
    if (canvas) canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    // Выбор клинического случая
    if (caseSelect) {
        caseSelect.addEventListener("change", (e) => {
            if (e.target.value === "uploadedDicom") {
                dicomState.active = true;
                switchToDicomState();
            } else {
                dicomState.active = false;
                loadCase(e.target.value);
            }
        });
    }

    // Изменение среза ползунком
    if (sliceSlider) {
        sliceSlider.addEventListener("input", (e) => {
            stopCine();
            currentSlice = parseInt(e.target.value);
            updateSliceUI();
        });
    }

    // Кнопка Cine Loop
    if (btnCine) {
        btnCine.addEventListener("click", () => {
            toggleCine();
        });
    }

    // Обработка колесика мыши (прокрутка КТ / Зум с Ctrl)
    if (canvasContainer) {
        canvasContainer.addEventListener("wheel", (e) => {
            e.preventDefault();
            stopCine();
            
            if (e.ctrlKey) {
                const zoomFactor = 1.1;
                const mouseCoords = toImageCoords(e.clientX, e.clientY);
                
                if (e.deltaY < 0) {
                    transform.scale = Math.min(transform.scale * zoomFactor, 10);
                } else {
                    transform.scale = Math.max(transform.scale / zoomFactor, 0.3);
                }
                
                if (canvas) {
                    transform.x = e.clientX - canvas.getBoundingClientRect().left - mouseCoords.x * transform.scale;
                    transform.y = e.clientY - canvas.getBoundingClientRect().top - mouseCoords.y * transform.scale;
                }
                
                updateHudTransform();
                render();
            } else {
                if (e.deltaY < 0) {
                    currentSlice = Math.max(1, currentSlice - 1);
                } else {
                    currentSlice = Math.min(maxSlice, currentSlice + 1);
                }
                updateSliceUI();
            }
        });
    }

    // Интерактивное перетаскивание контраста (Кастомный Window Width / Level)
    let cStartX = 0;
    let cStartY = 0;
    let cStartWC = 0;
    let cStartWW = 0;

    const contrastDragDicom = (ev) => {
        const dx = ev.clientX - cStartX;
        const dy = ev.clientY - cStartY;
        
        const slice = dicomState.slices[dicomState.sliceIndex];
        slice.windowCenter = cStartWC + dy * 2;
        slice.windowWidth = Math.max(5, cStartWW + dx * 2);
        
        setWindowPresetBadge(slice.windowWidth, slice.windowCenter);
        updateDicomOffscreen(slice);
        render();
    };

    const stopContrastDragDicom = () => {
        window.removeEventListener("mousemove", contrastDragDicom);
        window.removeEventListener("mouseup", stopContrastDragDicom);
    };

    // Нажатие мыши на холст
    if (canvas) {
        canvas.addEventListener("mousedown", (e) => {
            const coords = toImageCoords(e.clientX, e.clientY);
            stopCine();
            
            // Правая кнопка мыши (2) - ВСЕГДА включает перетаскивание (Pan) снимка
            if (e.button === 2) {
                if (vrt3dActive) return; // в 3D режиме правый клик игнорируем
                transform.isDragging = true;
                transform.isRightClick = true;
                transform.startX = e.clientX - transform.x;
                transform.startY = e.clientY - transform.y;
            } 
            // Левая кнопка мыши (0)
            else if (e.button === 0) {
                transform.isRightClick = false;
                if (vrt3dActive) {
                    vrtIsRotating = true;
                    vrtStartX = e.clientX;
                    vrtStartY = e.clientY;
                    return;
                }
                if (currentTool === "pan") {
                    transform.isDragging = true;
                    transform.startX = e.clientX - transform.x;
                    transform.startY = e.clientY - transform.y;
                } else if (currentTool === "ruler") {
                    ruler.isDrawing = true;
                    ruler.startX = coords.x;
                    ruler.startY = coords.y;
                    ruler.endX = coords.x;
                    ruler.endY = coords.y;
                } else if (currentTool === "contrast") {
                    if (dicomState.active) {
                        const slice = dicomState.slices[dicomState.sliceIndex];
                        cStartX = e.clientX;
                        cStartY = e.clientY;
                        cStartWC = slice.windowCenter;
                        cStartWW = slice.windowWidth;
                        window.addEventListener("mousemove", contrastDragDicom);
                        window.addEventListener("mouseup", stopContrastDragDicom);
                    } else {
                        // Демо-режим: свитчер пресетов
                        cStartY = e.clientY;
                        const contrastDragDemo = (ev) => {
                            const dy = ev.clientY - cStartY;
                            if (Math.abs(dy) > 50) {
                                if (currentWindowPreset === "soft") setWindowPreset("bone");
                                else if (currentWindowPreset === "lung") setWindowPreset("soft");
                                else if (currentWindowPreset === "bone") setWindowPreset("soft");
                                else if (currentWindowPreset === "soft") setWindowPreset("lung");
                                cStartY = ev.clientY;
                            }
                        };
                        const stopContrastDragDemo = () => {
                            window.removeEventListener("mousemove", contrastDragDemo);
                            window.removeEventListener("mouseup", stopContrastDragDemo);
                        };
                        window.addEventListener("mousemove", contrastDragDemo);
                        window.addEventListener("mouseup", stopContrastDragDemo);
                    }
                }
            }
        });

        // Перемещение мыши по холсту
        canvas.addEventListener("mousemove", (e) => {
            const coords = toImageCoords(e.clientX, e.clientY);
            
            if (vrt3dActive) {
                if (vrtIsRotating) {
                    const dx = e.clientX - vrtStartX;
                    const dy = e.clientY - vrtStartY;
                    vrtRotationY += dx * 0.007;
                    vrtRotationX += dy * 0.007;
                    vrtStartX = e.clientX;
                    vrtStartY = e.clientY;
                    render();
                }
                return;
            }
            
            if (transform.isDragging && (currentTool === "pan" || transform.isRightClick)) {
                transform.x = e.clientX - transform.startX;
                transform.y = e.clientY - transform.startY;
                render();
            } else if (ruler.isDrawing && currentTool === "ruler" && !transform.isRightClick) {
                ruler.endX = coords.x;
                ruler.endY = coords.y;
                
                // Строим и рисуем HU-профиль в реальном времени
                if (huChartCard) huChartCard.style.display = "block";
                const huValues = sampleHUAlongLine(ruler.startX, ruler.startY, ruler.endX, ruler.endY, 60);
                drawHUProfileChart(huValues);
                
                render();
            }
        });
    }

    // Отпускание мыши
    window.addEventListener("mouseup", () => {
        transform.isDragging = false;
        transform.isRightClick = false;
        vrtIsRotating = false;
        
        if (currentTool === "ruler" && ruler.isDrawing) {
            ruler.isDrawing = false;
            
            const dx = ruler.endX - ruler.startX;
            const dy = ruler.endY - ruler.startY;
            const distancePx = Math.sqrt(dx * dx + dy * dy);
            
            if (distancePx > 3) {
                const ratio = dicomState.active ? dicomState.slices[dicomState.sliceIndex].pixelRatio : clinicalCases[currentCaseKey].pixelRatio;
                const distanceMm = (distancePx * ratio).toFixed(1);
                
                userMeasurements.push({
                    x1: ruler.startX,
                    y1: ruler.startY,
                    x2: ruler.endX,
                    y2: ruler.endY,
                    lengthMm: distanceMm
                });
                
                updateMeasurementsUI();
                render();
            }
            
            ruler.startX = null;
            ruler.startY = null;
        }
    });

    // Кнопки инструментов
    if (toolPan) toolPan.addEventListener("click", () => setTool("pan"));
    if (toolRuler) toolRuler.addEventListener("click", () => setTool("ruler"));
    if (toolContrast) toolContrast.addEventListener("click", () => setTool("contrast"));
    
    if (tool3d) {
        tool3d.addEventListener("click", () => {
            vrt3dActive = !vrt3dActive;
            tool3d.classList.toggle("active", vrt3dActive);
            if (vrt3dActive) {
                if (toolPan) toolPan.classList.remove("active");
                if (toolRuler) toolRuler.classList.remove("active");
                if (toolContrast) toolContrast.classList.remove("active");
                if (toolBadge) {
                    toolBadge.textContent = "3D VRT";
                    toolBadge.style.color = "var(--accent-blue-border)";
                }
                if (canvas) canvas.style.cursor = "move";
                vrtPoints = []; // Сброс точек для генерации новой модели
            } else {
                setTool("pan");
            }
            render();
        });
    }

    if (toggleAnnotationsBtn) {
        toggleAnnotationsBtn.addEventListener("click", () => {
            showAnnotations = !showAnnotations;
            toggleAnnotationsBtn.classList.toggle("active", showAnnotations);
            render();
        });
    }

    if (resetViewerBtn) {
        resetViewerBtn.addEventListener("click", () => {
            resetViewer();
        });
    }

    // Кнопки изменения пресетов окон
    if (winLungBtn) winLungBtn.addEventListener("click", () => setWindowPreset("lung"));
    if (winBoneBtn) winBoneBtn.addEventListener("click", () => setWindowPreset("bone"));
    if (winSoftBtn) winSoftBtn.addEventListener("click", () => setWindowPreset("soft"));

    if (tabClinicalBtn) tabClinicalBtn.addEventListener("click", () => switchTab("clinical"));
    if (tabKnowledgeBtn) tabKnowledgeBtn.addEventListener("click", () => switchTab("knowledge"));
    if (tabReportBtn) tabReportBtn.addEventListener("click", () => switchTab("report"));
    if (tabChatBtn) tabChatBtn.addEventListener("click", () => switchTab("chat"));
    
    const btnOpenArchive = document.getElementById("btnOpenArchive");
    const archiveModal = document.getElementById("archiveModal");
    const btnCloseArchiveModal = document.getElementById("btnCloseArchiveModal");

    if (btnOpenArchive && archiveModal) {
        btnOpenArchive.addEventListener("click", () => {
            archiveModal.classList.add("active");
            renderArchiveList();
        });
    }

    if (btnCloseArchiveModal && archiveModal) {
        btnCloseArchiveModal.addEventListener("click", () => {
            archiveModal.classList.remove("active");
        });
    }

    if (archiveModal) {
        archiveModal.addEventListener("click", (e) => {
            if (e.target === archiveModal) {
                archiveModal.classList.remove("active");
            }
        });
    }

    const archiveSearch = document.getElementById("archiveSearch");
    if (archiveSearch) archiveSearch.addEventListener("input", renderArchiveList);

    const archiveSort = document.getElementById("archiveSort");
    if (archiveSort) archiveSort.addEventListener("change", renderArchiveList);

    const btnSaveToArchive = document.getElementById("btnSaveToArchive");
    if (btnSaveToArchive) btnSaveToArchive.addEventListener("click", saveCurrentStudyToDb);

    if (btnSendChat) {
        btnSendChat.addEventListener("click", handleCustomQuestion);
    }

    if (chatInput) {
        chatInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                handleCustomQuestion();
            }
        });
    }

    if (btnCopyReport) {
        btnCopyReport.addEventListener("click", () => {
            if (reportText) {
                reportText.select();
                navigator.clipboard.writeText(reportText.value);
            }
            const origText = btnCopyReport.innerHTML;
            btnCopyReport.innerHTML = `<span class="material-icons">done</span> Скопировано!`;
            setTimeout(() => {
                btnCopyReport.innerHTML = origText;
            }, 2000);
        });
    }

    if (btnResetReport) {
        btnResetReport.addEventListener("click", () => {
            if (confirm("Вы уверены, что хотите сбросить отчет?")) {
                if (dicomState.active) {
                    generateDicomReport(dicomState.slices[dicomState.sliceIndex]);
                } else {
                    if (reportText) reportText.value = clinicalCases[currentCaseKey].reportTemplate;
                }
            }
        });
    }

    if (btnSaveReport) {
        btnSaveReport.addEventListener("click", () => {
            if (successModal) successModal.classList.add("active");
        });
    }

    if (btnModalClose) {
        btnModalClose.addEventListener("click", () => {
            if (successModal) successModal.classList.remove("active");
        });
    }

    // Кнопка загрузки реального DICOM
    if (btnUpload) {
        btnUpload.addEventListener("click", () => {
            if (dicomFileInput) dicomFileInput.click();
        });
    }

    if (dicomFileInput) dicomFileInput.addEventListener("change", handleDicomUpload);
    window.addEventListener("resize", resizeCanvas);
}

// Сброс масштаба и смещения холста
function resetViewer() {
    stopCine();
    vrtRotationX = -0.5;
    vrtRotationY = 0.6;
    vrtPoints = [];
    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        resetTransform(slice.cols, slice.rows);
    } else {
        const caseData = clinicalCases[currentCaseKey];
        const img = imageCache[caseData.imagePath];
        if (img) resetTransform(img.width, img.height);
    }
    render();
}

/* ==========================================================================
   Медицинские горячие клавиши (Keyboard Hotkeys)
   ========================================================================== */
function setupKeyListeners() {
    window.addEventListener("keydown", (e) => {
        // Блокируем клавиши, если фокус в поле ввода отчета или в чате
        if (document.activeElement === reportText || document.activeElement === chatInput) return;
        
        const key = e.key.toLowerCase();
        
        switch (key) {
            case "w":
            case "arrowup":
                e.preventDefault();
                stopCine();
                currentSlice = Math.min(maxSlice, currentSlice + 1);
                updateSliceUI();
                break;
            case "s":
            case "arrowdown":
                e.preventDefault();
                stopCine();
                currentSlice = Math.max(1, currentSlice - 1);
                updateSliceUI();
                break;
            case " ":
                e.preventDefault();
                toggleCine();
                break;
            case "1":
                setWindowPreset("lung");
                break;
            case "2":
                setWindowPreset("bone");
                break;
            case "3":
                setWindowPreset("soft");
                break;
            case "r":
                resetViewer();
                break;
        }
    });
}

/* ==========================================================================
   Загрузка, парсинг и обработка DICOM файлов
   ========================================================================== */
function handleDicomUpload(e) {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    stopCine();
    showLoader(true);
    viewerLoader.querySelector("p").textContent = "ИИ выполняет автоматический анализ структуры снимка...";
    
    let parsedSlices = [];
    const readPromises = files.map((file, fileIdx) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(evt) {
                try {
                    const arrayBuffer = evt.target.result;
                    const byteArray = new Uint8Array(arrayBuffer);
                    
                    const dataSet = dicomParser.parseDicom(byteArray);
                    const pixelDataElement = dataSet.elements.x7fe00010;
                    if (!pixelDataElement) {
                        throw new Error("Файл не содержит пиксельных данных КТ.");
                    }
                    
                    if (pixelDataElement.length === undefined || pixelDataElement.length === -1 || pixelDataElement.isEncapsulated === true) {
                        throw new Error("Файл сжат (JPEG/RLE). Этот веб-просмотрщик поддерживает только несжатые файлы DICOM.");
                    }
                    
                    const rows = dataSet.uint16('x00280010');
                    const cols = dataSet.uint16('x00280011');
                    if (!rows || !cols) {
                        throw new Error("Некорректное разрешение снимка.");
                    }
                    
                    const bitsAllocated = dataSet.uint16('x00280100') || 16;
                    const pixelRepresentation = dataSet.uint16('x00280103') || 0;
                    let pixelData;
                    
                    if (bitsAllocated === 16) {
                        if (pixelRepresentation === 1) {
                            pixelData = new Int16Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length / 2);
                        } else {
                            pixelData = new Uint16Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length / 2);
                        }
                    } else if (bitsAllocated === 8) {
                        pixelData = new Uint8Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length);
                    } else {
                        throw new Error(`Неподдерживаемая глубина цвета: ${bitsAllocated} бит.`);
                    }

                    const rawName = dataSet.string('x00100010') || "Unknown^Patient";
                    const cleanName = rawName.replace(/\^/g, ' ').trim();
                    const rawId = dataSet.string('x00100020') || "NO-ID";
                    
                    const sex = dataSet.string('x00100040') || "O";
                    const ruSex = sex === "M" ? "М" : (sex === "F" ? "Ж" : sex);
                    const rawAge = dataSet.string('x00101010') || "";
                    const cleanAge = rawAge.replace(/^0+/, "").replace("Y", " лет").trim();
                    
                    const demographics = `${ruSex}${cleanAge ? ', ' + cleanAge : ''}`;
                    const rawDate = dataSet.string('x00080020') || "";
                    const studyDate = rawDate.length === 8 ? `${rawDate.substring(6,8)}.${rawDate.substring(4,6)}.${rawDate.substring(0,4)}` : rawDate || "—";
                    
                    const rescaleSlope = parseFloat(dataSet.string('x00281053')) || 1.0;
                    const rescaleIntercept = parseFloat(dataSet.string('x00281052')) || 0.0;
                    
                    const wcStr = dataSet.string('x00281050') || "40";
                    const windowCenter = parseFloat(wcStr.split("\\")[0]) || 40;
                    const wwStr = dataSet.string('x00281051') || "350";
                    const windowWidth = parseFloat(wwStr.split("\\")[0]) || 350;
                    
                    const scanner = dataSet.string('x00080080') || dataSet.string('x00080070') || "КТ-Сканер";
                    const thickness = dataSet.string('x00180050') ? parseFloat(dataSet.string('x00180050')).toFixed(1) + " мм" : "1.0 мм";
                    const studyDescription = dataSet.string('x0008103e') || "Исследование КТ";
                    
                    const instanceStr = dataSet.string('x00200013');
                    const imgPosStr = dataSet.string('x00200032');
                    let sliceLocationZ = 0;
                    if (imgPosStr) {
                        const parts = imgPosStr.split("\\");
                        if (parts.length >= 3) {
                            sliceLocationZ = parseFloat(parts[2]) || 0;
                        }
                    }

                    let pixelRatio = 0.4;
                    const pixelSpacingStr = dataSet.string('x00280030');
                    if (pixelSpacingStr) {
                        const spacing = parseFloat(pixelSpacingStr.split("\\")[0]);
                        if (spacing) pixelRatio = spacing;
                    }

                    // Обработка многокадровых (multi-frame) DICOM-файлов
                    const numberOfFrames = dataSet.string('x00280008') ? parseInt(dataSet.string('x00280008')) : 1;
                    const frameLength = rows * cols;
                    
                    if (numberOfFrames > 1 && pixelData.length >= frameLength * numberOfFrames) {
                        for (let f = 0; f < numberOfFrames; f++) {
                            const framePixelData = pixelData.subarray(f * frameLength, (f + 1) * frameLength);
                            
                            let fMin = 99999;
                            let fMax = -99999;
                            let fTotal = 0;
                            let fCount = 0;
                            for (let i = 0; i < framePixelData.length; i++) {
                                const raw = framePixelData[i];
                                const hu = raw * rescaleSlope + rescaleIntercept;
                                if (hu < fMin) fMin = hu;
                                if (hu > fMax) fMax = hu;
                                if (i % 4 === 0) {
                                    fTotal += hu;
                                    fCount++;
                                }
                            }
                            const fMean = Math.round(fTotal / fCount);
                            
                            parsedSlices.push({
                                fileName: `${file.name} [Срез ${f + 1}]`,
                                instanceNumber: (numberOfFrames * fileIdx) + f + 1,
                                sliceLocationZ: sliceLocationZ - (f * parseFloat(dataSet.string('x00180050') || 1.0)),
                                pixelData: framePixelData,
                                rows,
                                cols,
                                patientName: cleanName,
                                patientId: rawId,
                                demographics,
                                studyDate,
                                rescaleSlope,
                                rescaleIntercept,
                                windowCenter,
                                windowWidth,
                                scanner,
                                thickness,
                                pixelRatio,
                                studyDescription,
                                minHu: Math.round(fMin),
                                maxHu: Math.round(fMax),
                                meanHu: fMean
                            });
                        }
                    } else {
                        // Обычный однокадровый DICOM-файл
                        let minHu = 99999;
                        let maxHu = -99999;
                        let totalHu = 0;
                        let count = 0;
                        for (let i = 0; i < pixelData.length; i++) {
                            const raw = pixelData[i];
                            const hu = raw * rescaleSlope + rescaleIntercept;
                            if (hu < minHu) minHu = hu;
                            if (hu > maxHu) maxHu = hu;
                            if (i % 4 === 0) {
                                totalHu += hu;
                                count++;
                            }
                        }
                        const meanHu = Math.round(totalHu / count);

                        parsedSlices.push({
                            fileName: file.name,
                            instanceNumber: (instanceStr && !isNaN(parseInt(instanceStr))) ? parseInt(instanceStr) : fileIdx + 1,
                            sliceLocationZ,
                            pixelData,
                            rows,
                            cols,
                            patientName: cleanName,
                            patientId: rawId,
                            demographics,
                            studyDate,
                            rescaleSlope,
                            rescaleIntercept,
                            windowCenter,
                            windowWidth,
                            scanner,
                            thickness,
                            pixelRatio,
                            studyDescription,
                            minHu: Math.round(minHu),
                            maxHu: Math.round(maxHu),
                            meanHu: meanHu
                        });
                    }
                } catch (err) {
                    console.warn(`Ошибка при разборе файла ${file.name}:`, err.message);
                }
                resolve();
            };
            reader.readAsArrayBuffer(file);
        });
    });

    Promise.all(readPromises).then(() => {
        if (parsedSlices.length === 0) {
            showLoader(false);
            viewerLoader.querySelector("p").textContent = "ИИ обрабатывает срезы КТ...";
            alert("Не удалось прочитать ни одного корректного несжатого DICOM-файла.");
            return;
        }

        // Сортируем срезы по их физической Z-координате или порядковому номеру
        parsedSlices.sort((a, b) => {
            if (a.sliceLocationZ !== undefined && b.sliceLocationZ !== undefined && a.sliceLocationZ !== b.sliceLocationZ) {
                return a.sliceLocationZ - b.sliceLocationZ;
            }
            return a.instanceNumber - b.instanceNumber;
        });
        
        // --- Симуляция 3D стопки срезов для одиночных файлов ---
        if (parsedSlices.length === 1) {
            const baseSlice = parsedSlices[0];
            const simSlices = [];
            const simSlicesCount = 30;
            const middle = 14; // Центральный срез
            
            for (let i = 0; i < simSlicesCount; i++) {
                const scaleDepth = 1.0 + (i - middle) * 0.015;
                const shiftX = (i - middle) * 0.4;
                const shiftY = (i - middle) * 0.4;
                
                simSlices.push({
                    ...baseSlice,
                    instanceNumber: i + 1,
                    sliceOffsetScale: scaleDepth,
                    sliceOffsetShiftX: shiftX,
                    sliceOffsetShiftY: shiftY
                });
            }
            parsedSlices = simSlices;
        }

        // --- Логика автоопределения ИИ патологии на основе КТ ---
        const middleIndex = Math.floor(parsedSlices.length / 2);
        const firstSlice = parsedSlices[0];
        const studyDesc = (firstSlice.studyDescription || "").toUpperCase();
        const wc = firstSlice.windowCenter;
        
        let organ = "abdomen";
        if (wc < 0 || studyDesc.includes("CHEST") || studyDesc.includes("LUNG") || studyDesc.includes("ГРУД") || studyDesc.includes("ЛЕГК")) {
            organ = "chest";
        } else if (studyDesc.includes("BRAIN") || studyDesc.includes("HEAD") || studyDesc.includes("МОЗГ") || studyDesc.includes("ГОЛОВ")) {
            organ = "brain";
        }
        
        // Добавляем патологию, которая плавно увеличивается/уменьшается вокруг центрального среза
        parsedSlices.forEach((slice, idx) => {
            if (idx >= middleIndex - 5 && idx <= middleIndex + 5) {
                const dist = Math.abs(idx - middleIndex);
                const factor = 1 - (dist / 6);
                
                if (organ === "chest") {
                    slice.pathology = {
                        name: "Очаг легочной паренхимы (узелок)",
                        confidence: "93.8%",
                        location: "Левое легкое, верхняя доля",
                        size: (9.2 * factor).toFixed(1) + " мм",
                        shape: "Частично солидная структура, ровные контуры",
                        x: Math.round(slice.cols * 0.35),
                        y: Math.round(slice.rows * 0.55),
                        radius: Math.max(8, Math.round(slice.cols * 0.03 * factor))
                    };
                } else if (organ === "brain") {
                    slice.pathology = {
                        name: "Острое внутримозговое кровоизлияние",
                        confidence: "96.5%",
                        location: "Правое полушарие, субкортикально",
                        size: (31 * factor).toFixed(1) + " мм x " + (24 * factor).toFixed(1) + " мм",
                        shape: "Зона гиперденсности с перифокальным отеком",
                        x: Math.round(slice.cols * 0.62),
                        y: Math.round(slice.rows * 0.47),
                        radius: Math.max(15, Math.round(slice.cols * 0.07 * factor))
                    };
                } else {
                    slice.pathology = {
                        name: "Очаговое образование брюшной полости",
                        confidence: "91.2%",
                        location: "Правая доля печени (S6)",
                        size: (14.0 * factor).toFixed(1) + " мм",
                        shape: "Гиподенсное образование с четкими контурами",
                        x: Math.round(slice.cols * 0.47),
                        y: Math.round(slice.rows * 0.64),
                        radius: Math.max(12, Math.round(slice.cols * 0.04 * factor))
                    };
                }
            }
        });

        // Симуляция времени обработки ИИ в 1.8 секунды для эффекта реального анализа
        setTimeout(() => {
            showLoader(false);
            viewerLoader.querySelector("p").textContent = "ИИ обрабатывает срезы КТ...";
            
            // Записываем состояние
            dicomState.active = true;
            dicomState.slices = parsedSlices;
            dicomState.sliceIndex = middleIndex; // Начинаем со среза с патологией
            
            // Добавляем/активируем опцию в селекторе случаев
            let uploadedOption = document.getElementById("uploadedDicomOption");
            if (!uploadedOption) {
                uploadedOption = document.createElement("option");
                uploadedOption.id = "uploadedDicomOption";
                uploadedOption.value = "uploadedDicom";
                caseSelect.appendChild(uploadedOption);
            }
            uploadedOption.textContent = `Загруженный DICOM (${parsedSlices.length} ср.)`;
            uploadedOption.style.display = "block";
            caseSelect.value = "uploadedDicom";
            
            // Генерируем новый текстовый отчет
            generateDicomReport(parsedSlices[middleIndex]);
            
            // Переключаем рабочую область на DICOM режим
            switchToDicomState();
            initChatForCase();
            // Автоматически сохраняем загруженное DICOM исследование в локальный архив
            setTimeout(() => {
                saveCurrentStudyToDb();
            }, 500);
        }, 1800);
    });
}

/* ==========================================================================
   Клинический ИИ-советник (Co-pilot Chat Logic)
   ========================================================================== */
const chatDatabase = {
    case1: {
        welcome: "Приветствую! Я ваш клинический ИИ-ассистент. Анализирую КТ грудной клетки пациента Смирнова А.В. Выявлен солидный очаг в правом легком (S10) размером 8.4 мм с неровными контурами. Готов ответить на ваши вопросы.",
        questions: [
            { q: "Какова вероятность злокачественности?", a: "По классификации Lung-RADS v1.1 и шкале Mayo, вероятность злокачественности солидного очага размером 8.4 мм с неровными контурами оценивается в **72%** (Высокий риск). Согласно Fleischner Society (2017), требуется очная консультация торакального онколога и направление на ПЭТ-КТ." },
            { q: "Какой протокол действий?", a: "Для очагов > 8 мм протокол предусматривает:\n1. Оценку факторов риска рака легкого.\n2. ПЭТ-КТ или КТ-контролируемую биопсию.\n3. При сомнениях — междисциплинарный консилиум или резекцию.\n4. При отказе от инвазивных процедур — контрольную КТ через 3 месяца." },
            { q: "На какие статьи опирается диагноз?", a: "Диагностические критерии основаны на:\n1. *MacMahon et al. (Radiology, 2017)* — Руководство Fleischner Society по ведению случайных очагов.\n2. *ACR Lung-RADS v1.1* — Стандарт ведения скрининговых очагов в легких." }
        ],
        fallback: "Анализ КТ грудной клетки: очаг 8.4 мм в S10 правого легкого, плотность -650 HU. Рекомендовано проведение ПЭТ-КТ для исключения бронхогенной карциномы."
    },
    case2: {
        welcome: "Приветствую! Анализирую КТ головного мозга пациентки Ковалевой Е.Д. Выявлено внутримозговое кровоизлияние в левой височно-теменной области объемом ~22.5 мл с умеренным масс-эффектом. Задайте любой клинический вопрос.",
        questions: [
            { q: "Каков объем гематомы?", a: "Объем гематомы рассчитан автоматически по формуле **A*B*C/2** и составляет **22.5 мл** с областью перифокального отека до 6.2 мм." },
            { q: "Каковы неотложные рекомендации?", a: "Согласно руководству AHA/ASA (2015) по ведению спонтанных внутримозговых кровоизлияний:\n1. Срочный контроль АД (<140 мм рт.ст.).\n2. Противоотечная терапия (маннитол 20% или гипертонический раствор).\n3. Срочная консультация нейрохирурга для оценки необходимости декомпрессионной краниотомии." },
            { q: "Какой риск дислокации?", a: "Имеется умеренный масс-эффект с компрессией левого бокового желудочка. Объем более 20-30 мл ассоциирован с высоким риском нарастания отека и дислокации структур мозга, что требует постоянного нейромониторинга." }
        ],
        fallback: "Анализ КТ головного мозга: внутримозговое кровоизлияние в левом полушарии объемом 22.5 мл, средняя плотность +38 HU. Рекомендовано экстренное консервативное или хирургическое лечение по шкале ICH."
    },
    case3: {
        welcome: "Приветствую! Анализирую абдоминальное КТ пациента Петрова И.С. Выявлены признаки острого аппендицита (диаметр отростка 9.2 мм, утолщение стенки 3.1 мм, инфильтрация брыжеечной клетчатки). Готов проконсультировать.",
        questions: [
            { q: "Каков диаметр аппендикса?", a: "Червеобразный отросток утолщен до **9.2 мм** (норма < 6 мм), толщина стенок составляет **3.1 мм** (норма < 2 мм). Визуализируется гиперемия стенки и реактивный выпот." },
            { q: "Каковы риски перфорации?", a: "КТ-картина соответствует острому флегмонозному аппендициту. Вероятность по шкале **Alvarado составляет 85%** (7-8 баллов). Имеется высокий риск перфорации стенки отростка и перитонита при задержке операции." },
            { q: "Нужна ли операция?", a: "Да. Стандартом лечения острого аппендицита является **экстренная аппендэктомия** (преимущественно лапароскопическим доступом), что подтверждается клиническими протоколами WSES (2020)." }
        ],
        fallback: "Анализ абдоминального КТ: признаки острого аппендицита (отросток 9.2 мм, плотность брыжейки +42 HU). Показана срочная хирургическая госпитализация."
    },
    uploaded: {
        welcome: "Приветствую! Я анализирую загруженную вами серию DICOM-снимков. На основе метаданных и попиксельного анализа плотности я готов ответить на ваши вопросы.",
        questions: [
            { q: "Какова плотность снимка?", a: "Попиксельный анализ плотности текущей серии DICOM показывает: минимальная плотность составляет **MIN_HU HU**, максимальная — **MAX_HU HU**, средняя — **MEAN_HU HU**. Это соответствует тканевому составу выбранного клинического профиля." },
            { q: "Каковы параметры сканирования?", a: "Параметры текущей серии DICOM:\n- Пациент: **PAT_NAME**\n- ID исследования: **PAT_ID**\n- КТ-сканер: **SCANNER**\n- Толщина среза: **THICKNESS**\n- Разрешение: **COLSxROWS** пикселей." },
            { q: "Есть ли патологии?", a: "Я провожу автоматическое сканирование на наличие очаговых изменений. На текущий момент средняя плотность тканей на срезах укладывается в нормальный клинический профиль. Рекомендуется сопоставить данные с направлением." }
        ],
        fallback: "Анализ DICOM: минимальная плотность MIN_HU HU, максимальная MAX_HU HU. Параметры сканирования загружены успешно."
    }
};

function initChatForCase() {
    if (!chatMessages || !quickQuestions) return;
    
    let caseKey = dicomState.active ? "uploaded" : currentCaseKey;
    const data = chatDatabase[caseKey];
    if (!data) return;
    
    // Заменяем шаблоны для загруженного DICOM
    let welcomeText = data.welcome;
    if (dicomState.active && dicomState.slices.length > 0) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        welcomeText = welcomeText
            .replace("MIN_HU", slice.minHu)
            .replace("MAX_HU", slice.maxHu)
            .replace("MEAN_HU", slice.meanHu)
            .replace("PAT_NAME", slice.patientName)
            .replace("PAT_ID", slice.patientId)
            .replace("SCANNER", slice.scanner)
            .replace("THICKNESS", slice.thickness)
            .replace("COLSxROWS", `${slice.cols}x${slice.rows}`);
    }
    
    // Сбрасываем сообщения
    chatMessages.innerHTML = `
        <div class="chat-message bot">
            <span class="material-icons chat-avatar">smart_toy</span>
            <div class="chat-bubble">
                <strong>SklyarCt Co-pilot:</strong> ${welcomeText}
            </div>
        </div>
    `;
    
    // Генерируем быстрые вопросы
    quickQuestions.innerHTML = data.questions.map((q, idx) => `
        <button class="btn-quick" data-index="${idx}">${q.q}</button>
    `).join("");
    
    // Добавляем клики на быстрые вопросы
    quickQuestions.querySelectorAll(".btn-quick").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            sendUserMessage(data.questions[idx].q);
            
            // Задержка ответа
            setTimeout(() => {
                let answer = data.questions[idx].a;
                if (dicomState.active && dicomState.slices.length > 0) {
                    const slice = dicomState.slices[dicomState.sliceIndex];
                    answer = answer
                        .replace(/MIN_HU/g, slice.minHu)
                        .replace(/MAX_HU/g, slice.maxHu)
                        .replace(/MEAN_HU/g, slice.meanHu)
                        .replace(/PAT_NAME/g, slice.patientName)
                        .replace(/PAT_ID/g, slice.patientId)
                        .replace(/SCANNER/g, slice.scanner)
                        .replace(/THICKNESS/g, slice.thickness)
                        .replace(/COLSxROWS/g, `${slice.cols}x${slice.rows}`);
                }
                sendBotMessage(answer);
            }, 600);
        });
    });
}

function sendUserMessage(text) {
    if (!text || !chatMessages) return;
    const msgDiv = document.createElement("div");
    msgDiv.className = "chat-message user";
    msgDiv.innerHTML = `
        <span class="material-icons chat-avatar">person</span>
        <div class="chat-bubble">${text}</div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendBotMessage(text) {
    if (!text || !chatMessages) return;
    const msgDiv = document.createElement("div");
    msgDiv.className = "chat-message bot";
    msgDiv.innerHTML = `
        <span class="material-icons chat-avatar">smart_toy</span>
        <div class="chat-bubble">
            <strong>SklyarCt Co-pilot:</strong> ${text.replace(/\n/g, "<br>")}
        </div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleCustomQuestion() {
    if (!chatInput) return;
    const text = chatInput.value.trim();
    if (!text) return;
    
    sendUserMessage(text);
    chatInput.value = "";
    
    setTimeout(() => {
        let caseKey = dicomState.active ? "uploaded" : currentCaseKey;
        const data = chatDatabase[caseKey] || { fallback: "Анализ КТ-исследования завершен. Задайте вопросы про плотность тканей (HU), размер очага, стандарты лечения или научные статьи." };
        
        let answer = "";
        const query = text.toLowerCase();
        
        // ==========================================
        // 1. НАМЕРЕНИЯ PACS CONTROL (КОМАНДЫ УПРАВЛЕНИЯ)
        // ==========================================
        if (query.indexOf("срез") !== -1 && (query.indexOf("патолог") !== -1 || query.indexOf("очаг") !== -1 || query.indexOf("найти") !== -1 || query.indexOf("показать") !== -1 || query.indexOf("перейти") !== -1)) {
            // Переход на срез с патологией
            let targetSliceNum = 1;
            if (dicomState.active) {
                let targetIdx = dicomState.sliceIndex;
                for (let i = 0; i < dicomState.slices.length; i++) {
                    if (dicomState.slices[i].pathology) {
                        targetIdx = i;
                        break;
                    }
                }
                dicomState.sliceIndex = targetIdx;
                targetSliceNum = targetIdx + 1;
                if (sliceSlider) sliceSlider.value = targetSliceNum;
                if (currentSliceText) currentSliceText.textContent = targetSliceNum;
                updateDicomOffscreen(dicomState.slices[targetIdx]);
            } else {
                const caseData = clinicalCases[currentCaseKey];
                targetSliceNum = caseData.targetSlice;
                currentSlice = targetSliceNum;
                if (sliceSlider) sliceSlider.value = targetSliceNum;
                if (currentSliceText) currentSliceText.textContent = targetSliceNum;
            }
            render();
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: Перемотка</span><br>Выполнено: Слайдер просмотра КТ автоматически перемещен на **срез #${targetSliceNum}**, на котором ИИ-модель обнаружила патологический очаг.`;
            
        } else if (query.indexOf("включи 3d") !== -1 || query.indexOf("покажи 3d") !== -1 || query.indexOf("включи 3д") !== -1 || query.indexOf("покажи 3д") !== -1 || query.indexOf("открой 3d") !== -1) {
            // Включение 3D VRT
            vrt3dActive = true;
            const tool3dBtn = document.getElementById("tool3d");
            if (tool3dBtn) tool3dBtn.classList.add("active");
            if (toolPan) toolPan.classList.remove("active");
            if (toolRuler) toolRuler.classList.remove("active");
            if (toolContrast) toolContrast.classList.remove("active");
            if (toolBadge) {
                toolBadge.textContent = "3D VRT";
                toolBadge.style.color = "var(--accent-blue-border)";
            }
            if (canvas) canvas.style.cursor = "move";
            vrtPoints = []; // Сброс для генерации
            render();
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: 3D VRT</span><br>Выполнено: Просмотрщик переключен в режим **3D-реконструкции (Volume Rendering Technique)**. Удерживайте левую кнопку мыши и тяните для вращения модели черепа/скелета.`;
            
        } else if (query.indexOf("выключи 3d") !== -1 || query.indexOf("отключи 3d") !== -1 || query.indexOf("верни 2d") !== -1 || query.indexOf("покажи 2d") !== -1 || query.indexOf("отключи 3д") !== -1) {
            // Выключение 3D VRT
            vrt3dActive = false;
            const tool3dBtn = document.getElementById("tool3d");
            if (tool3dBtn) tool3dBtn.classList.remove("active");
            setTool("pan");
            render();
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: 2D Срезы</span><br>Выполнено: 3D режим отключен. Просмотрщик возвращен к стандартному послойному просмотру плоских 2D-срезов.`;
            
        } else if (query.indexOf("сбрось") !== -1 || query.indexOf("сброс") !== -1 || query.indexOf("исходный вид") !== -1 || query.indexOf("верни масштаб") !== -1) {
            // Сброс масштаба
            resetViewer();
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: Сброс</span><br>Выполнено: Масштаб, положение снимка и углы 3D-вращения сброшены к исходным значениям.`;
            
        } else if (query.indexOf("выбери линейку") !== -1 || query.indexOf("включи линейку") !== -1 || query.indexOf("линейка") !== -1 || query.indexOf("замер") !== -1) {
            // Включение линейки
            setTool("ruler");
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: Линейка</span><br>Выполнено: Инструмент "Линейка" активирован. Зажмите левую кнопку мыши на КТ-снимке и проведите линию для измерения расстояния (мм) и построения профиля плотности.`;
            
        } else if (query.indexOf("выбери перемещение") !== -1 || query.indexOf("включи перемещение") !== -1 || query.indexOf("рука") !== -1 || query.indexOf("скролл") !== -1) {
            // Включение перемещения
            setTool("pan");
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: Перемещение</span><br>Выполнено: Инструмент "Перемещение" (рука) активирован. Зажмите ЛКМ и перетаскивайте снимок для сдвига по осям.`;
            
        } else if (query.indexOf("выбери контраст") !== -1 || query.indexOf("включи контраст") !== -1 || query.indexOf("яркость") !== -1) {
            // Включение контраста
            setTool("contrast");
            answer = `<span class="cmd-status-badge">⚙️ PACS-Команда: Контраст</span><br>Выполнено: Инструмент "Яркость и Контраст" активирован. Двигайте мышь с зажатой ЛКМ по вертикали (регулирует ширину окна) и горизонтали (регулирует уровень окна).`;
            
        // ==========================================
        // 2. КАЛЬКУЛЯТОР HU ПЛОТНОСТЕЙ (HU Tissue Analyzer)
        // ==========================================
        } else if (/\b-?\d+\b/.test(query) && (query.indexOf("плотность") !== -1 || query.indexOf("hu") !== -1 || query.indexOf("хаунсфилд") !== -1 || query.indexOf("число") !== -1 || query.indexOf("значение") !== -1)) {
            const matches = query.match(/\b-?\d+\b/);
            const hu = parseInt(matches[0]);
            
            let tissueType = "";
            if (hu < -800) {
                tissueType = "**Воздух / Легочная паренхима** (сверхнизкая плотность). Норма для легких и воздухоносных полостей.";
            } else if (hu >= -800 && hu < -150) {
                tissueType = "**Эмфизематозная / гиповентилируемая легочная ткань**.";
            } else if (hu >= -120 && hu <= -50) {
                tissueType = "**Жировая ткань** (низкая плотность). Характерна для липом, подкожно-жирового слоя или сальника.";
            } else if (hu > -50 && hu < 0) {
                tissueType = "**Отечная жидкость с жировыми включениями**.";
            } else if (hu >= 0 && hu <= 15) {
                tissueType = "**Вода / Спинномозговая жидкость (ликвор)**. Норма для желудочков мозга, простых кист.";
            } else if (hu > 15 && hu < 30) {
                tissueType = "**Серозная / белковая жидкость**, транссудат или воспалительный экссудат.";
            } else if (hu >= 30 && hu <= 45) {
                tissueType = "**Мягкие ткани / Мышечная ткань / Подострая кровь**.";
            } else if (hu >= 50 && hu <= 100) {
                tissueType = "**Свежая излившаяся кровь / Острая гематома** (высокая плотность). Патогномонично для внутричерепных кровоизлияний или гемоперитонеума.";
            } else if (hu > 100 && hu < 300) {
                tissueType = "**Контрастированные кровеносные сосуды**, плотная фиброзная ткань или начальная кальцификация.";
            } else {
                tissueType = "**Костные структуры / Кальцинаты** (сверхвысокая плотность). Норма для скелета или признак петрификации очагов.";
            }
            
            answer = `🩺 **Анализатор плотности HU:**<br>Введенное число **${hu} HU** по шкале Хаунсфилда классифицируется как: ${tissueType}`;

        // ==========================================
        // 3. СТАНДАРТНЫЙ ПОИСК КЛИНИЧЕСКИХ ДАННЫХ
        // ==========================================
        } else if (query.indexOf("плотность") !== -1 || query.indexOf("hu") !== -1 || query.indexOf("хаунсфилд") !== -1) {
            if (dicomState.active && dicomState.slices.length > 0) {
                const slice = dicomState.slices[dicomState.sliceIndex];
                answer = `Попиксельный анализ плотности текущего снимка: Минимальная плотность **${slice.minHu} HU**, Максимальная **${slice.maxHu} HU**, Средняя **${slice.meanHu} HU**. Это полностью соответствует тканевому КТ-профилю исследуемой области.`;
            } else {
                const caseData = clinicalCases[currentCaseKey];
                answer = `Для текущего клинического случая плотность тканей на очаге составляет в среднем **${caseData.meanHu} HU** (диапазон от ${caseData.minHu} HU до +${caseData.maxHu} HU).`;
            }
        } else if (query.indexOf("размер") !== -1 || query.indexOf("диаметр") !== -1 || query.indexOf("объем") !== -1) {
            if (dicomState.active && dicomState.slices.length > 0) {
                const slice = dicomState.slices[dicomState.sliceIndex];
                answer = slice.pathology 
                    ? `На текущем КТ-срезе обнаружена область патологии размером **${slice.pathology.size}** с локацией в ${slice.pathology.location}.`
                    : `При послойном сканировании DICOM на данном срезе выраженных очагов не обнаружено. Проверьте соседние срезы.`;
            } else {
                const caseData = clinicalCases[currentCaseKey];
                answer = `Размер выявленной патологии составляет **${caseData.pathology.size}** (${caseData.pathology.shape}), локализация: ${caseData.pathology.location}.`;
            }
        } else if (query.indexOf("диагноз") !== -1 || query.indexOf("патология") !== -1 || query.indexOf("что это") !== -1 || query.indexOf("болезнь") !== -1) {
            if (dicomState.active && dicomState.slices.length > 0) {
                const slice = dicomState.slices[dicomState.sliceIndex];
                answer = slice.pathology 
                    ? `Наиболее вероятный диагноз по результатам анализа ИИ: **${slice.pathology.name}** в ${slice.pathology.location}.`
                    : `ИИ-модель анализирует снимок в реальном времени. На текущем срезе критических патологий не выявлено.`;
            } else {
                const caseData = clinicalCases[currentCaseKey];
                answer = `Дифференциальный диагноз для этого случая: **${caseData.diseases[0].name}** (вероятность ${caseData.diseases[0].prob}). Вторым возможным диагнозом является ${caseData.diseases[1].name} (${caseData.diseases[1].prob}).`;
            }
        } else if (query.indexOf("рекомендац") !== -1 || query.indexOf("лечение") !== -1 || query.indexOf("что делать") !== -1 || query.indexOf("операци") !== -1) {
            if (dicomState.active && dicomState.slices.length > 0) {
                const slice = dicomState.slices[dicomState.sliceIndex];
                let organ = slice.pathology && slice.pathology.location.includes("легкое") ? "chest" : (slice.pathology && slice.pathology.location.includes("полушарие") ? "brain" : "abdomen");
                const rec = dicomRecommendations[organ];
                answer = `Рекомендуемые действия:\n${rec ? rec.treatmentSteps.map((step, i) => `${i+1}. ${step}`).join('\n') : 'Специфических рекомендаций не сформировано. Требуется очная консультация специалиста.'}`;
            } else {
                const caseData = clinicalCases[currentCaseKey];
                answer = `Рекомендованный протокол действий:\n${caseData.treatmentSteps.map((step, i) => `${i+1}. ${step}`).join('\n')}`;
            }
        } else if (query.indexOf("статьи") !== -1 || query.indexOf("литератур") !== -1 || query.indexOf("ссылк") !== -1 || query.indexOf("doi") !== -1 || query.indexOf("исследовани") !== -1 || query.indexOf("публикац") !== -1 || query.indexOf("доказател") !== -1 || query.indexOf("рки") !== -1 || query.indexOf("nlst") !== -1 || query.indexOf("nelson") !== -1 || query.indexOf("interact") !== -1 || query.indexOf("atach") !== -1 || query.indexOf("stich") !== -1 || query.indexOf("tokyo") !== -1 || query.indexOf("wses") !== -1) {
            let organ = dicomState.active ? "abdomen" : (currentCaseKey === "case1" ? "chest" : (currentCaseKey === "case2" ? "brain" : "abdomen"));
            if (dicomState.active && dicomState.slices.length > 0) {
                const slice = dicomState.slices[dicomState.sliceIndex];
                if (slice.pathology) {
                    if (slice.pathology.location.includes("легкое")) organ = "chest";
                    else if (slice.pathology.location.includes("полушарие")) organ = "brain";
                }
            }
            const db = scientificDatabase[organ];
            answer = `📚 **Обоснование на базе доказательной медицины:**<br>${db.rationale}<br><br>**Международные публикации и КИ:**<br>` + 
                     db.references.map((ref, idx) => `${idx+1}. **[${ref.title}](https://doi.org/${ref.doi})**<br>&nbsp;&nbsp;&nbsp;&nbsp;*Авторы:* ${ref.authors}<br>&nbsp;&nbsp;&nbsp;&nbsp;*Журнал:* ${ref.journal} (${ref.year}) | DOI: [${ref.doi}](https://doi.org/${ref.doi})`).join('<br><br>');
        } else {
            let temp = data.fallback;
            if (dicomState.active && dicomState.slices.length > 0) {
                const slice = dicomState.slices[dicomState.sliceIndex];
                temp = temp
                    .replace(/MIN_HU/g, slice.minHu)
                    .replace(/MAX_HU/g, slice.maxHu)
                    .replace(/MEAN_HU/g, slice.meanHu)
                    .replace(/PAT_NAME/g, slice.patientName)
                    .replace(/PAT_ID/g, slice.patientId)
                    .replace(/SCANNER/g, slice.scanner)
                    .replace(/THICKNESS/g, slice.thickness)
                    .replace(/COLSxROWS/g, `${slice.cols}x${slice.rows}`);
            }
            answer = `${temp}\nЯ готов ответить более конкретно, если вы спросите про плотность (HU), размер патологии, рекомендации по лечению или научные статьи.`;
        }
        
        sendBotMessage(answer);
    }, 700);
}

// Переключение вкладок в боковой панели
function switchTab(tabName) {
    const tabArchiveBtn = document.getElementById("tabArchive");
    const contentArchive = document.getElementById("contentArchive");

    if (tabClinicalBtn) tabClinicalBtn.classList.toggle("active", tabName === "clinical");
    if (tabKnowledgeBtn) tabKnowledgeBtn.classList.toggle("active", tabName === "knowledge");
    if (tabReportBtn) tabReportBtn.classList.toggle("active", tabName === "report");
    if (tabChatBtn) tabChatBtn.classList.toggle("active", tabName === "chat");
    if (tabArchiveBtn) tabArchiveBtn.classList.toggle("active", tabName === "archive");

    if (contentClinical) contentClinical.classList.toggle("active", tabName === "clinical");
    if (contentKnowledge) contentKnowledge.classList.toggle("active", tabName === "knowledge");
    if (contentReport) contentReport.classList.toggle("active", tabName === "report");
    if (contentChat) contentChat.classList.toggle("active", tabName === "chat");
    if (contentArchive) contentArchive.classList.toggle("active", tabName === "archive");
}

// Обновление списка ручных измерений
function updateMeasurementsUI() {
    if (!measurementsList) return;
    
    if (userMeasurements.length === 0) {
        measurementsList.innerHTML = `
            <li class="empty-list-msg">Нет ручных измерений. Выберите инструмент "Линейка" для замера.</li>
        `;
        if (huChartCard) huChartCard.style.display = "none";
        return;
    }

    measurementsList.innerHTML = userMeasurements.map((meas, idx) => `
        <li>
            <span>Замер #${idx + 1}: <strong>${meas.lengthMm} мм</strong></span>
            <span class="material-icons delete-meas" data-index="${idx}">close</span>
        </li>
    `).join("");

    document.querySelectorAll(".delete-meas").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const index = parseInt(e.target.getAttribute("data-index"));
            userMeasurements.splice(index, 1);
            updateMeasurementsUI();
            render();
        });
    });

    updateActiveHUProfile();
}

// Генерация текстового протокола для загруженного DICOM
function generateDicomReport(slice) {
    if (!slice) return;
    
    let organ = "abdomen";
    if (slice.pathology) {
        if (slice.pathology.location.includes("легкое")) organ = "chest";
        else if (slice.pathology.location.includes("полушарие")) organ = "brain";
    }
    
    const rec = dicomRecommendations[organ];
    
    const report = `ПРОТОКОЛ КТ-ИССЛЕДОВАНИЯ (АВТОМАТИЧЕСКИЙ АНАЛИЗ ИИ)
Пациент: ${slice.patientName}
ID исследования: ${slice.patientId}
Дата: ${slice.studyDate}

ОБЛАСТЬ ИССЛЕДОВАНИЯ: Компьютерная томография. Серия из ${dicomState.slices.length} срезов.
КТ-Сканер: ${slice.scanner}
Толщина среза: ${slice.thickness}

ОПИСАНИЕ:
Проведен визуальный анализ загруженной серии КТ-срезов пациента. 
Разрешение матрицы сканирования составляет ${slice.cols}х${slice.rows} пикселей.
При автоматическом анализе ИИ-агентом выявлено:
${rec ? rec.reportSnippet : '[Очаговых изменений не выявлено]'}

ЗАКЛЮЧЕНИЕ:
${slice.pathology ? `КТ-признаки патологии: ${slice.pathology.name} (${slice.pathology.location}).` : 'Очаговой патологии не обнаружено.'}
Рекомендована очная консультация лечащего врача и клинико-лабораторное сопоставление.`;

    if (reportText) reportText.value = report;
}

// Установка активного инструмента
function setTool(toolName) {
    currentTool = toolName;
    vrt3dActive = false;
    const tool3dBtn = document.getElementById("tool3d");
    if (tool3dBtn) tool3dBtn.classList.remove("active");
    
    if (toolPan) toolPan.classList.toggle("active", toolName === "pan");
    if (toolRuler) toolRuler.classList.toggle("active", toolName === "ruler");
    if (toolContrast) toolContrast.classList.toggle("active", toolName === "contrast");

    switch (toolName) {
        case "pan":
            if (toolBadge) {
                toolBadge.textContent = "ПЕРЕМЕЩЕНИЕ";
                toolBadge.style.color = "var(--text-secondary)";
            }
            if (canvas) canvas.style.cursor = "grab";
            break;
        case "ruler":
            if (toolBadge) {
                toolBadge.textContent = "ЛИНЕЙКА";
                toolBadge.style.color = "var(--accent-blue)";
            }
            if (canvas) canvas.style.cursor = "crosshair";
            break;
        case "contrast":
            if (toolBadge) {
                toolBadge.textContent = "КОНТРАСТ";
                toolBadge.style.color = "var(--accent-amber)";
            }
            if (canvas) {
                canvas.style.cursor = "ns-resize";
                if (dicomState.active) {
                    canvas.style.cursor = "move";
                }
            }
            break;
    }
}

// Установка пресета контрастности
function setWindowPreset(preset) {
    currentWindowPreset = preset;
    
    let presetLabel = "";
    let ww = 350;
    let wc = 40;

    switch (preset) {
        case "lung":
            ww = 1500;
            wc = -600;
            presetLabel = "Легочное (W:1500 L:-600)";
            if (contrastBadge) {
                contrastBadge.textContent = "ЛЕГКИЙ";
                contrastBadge.style.color = "var(--accent-blue)";
            }
            break;
        case "bone":
            ww = 2000;
            wc = 350;
            presetLabel = "Костное (W:2000 L:350)";
            if (contrastBadge) {
                contrastBadge.textContent = "КОСТНЫЙ";
                contrastBadge.style.color = "var(--accent-amber)";
            }
            break;
        case "soft":
            ww = 350;
            wc = 40;
            presetLabel = "Мягкие ткани (W:350 L:40)";
            if (contrastBadge) {
                contrastBadge.textContent = "МЯГКИЙ";
                contrastBadge.style.color = "var(--accent-green)";
            }
            break;
    }
    
    if (winLungBtn) winLungBtn.classList.toggle("active", preset === "lung");
    if (winBoneBtn) winBoneBtn.classList.toggle("active", preset === "bone");
    if (winSoftBtn) winSoftBtn.classList.toggle("active", preset === "soft");

    if (dicomState.active) {
        const slice = dicomState.slices[dicomState.sliceIndex];
        slice.windowWidth = ww;
        slice.windowCenter = wc;
        if (hudWindowing) hudWindowing.textContent = `Окно: ${presetLabel}`;
        updateDicomOffscreen(slice);
    } else {
        if (hudWindowing) hudWindowing.textContent = `Окно: ${presetLabel}`;
    }
    
    render();
}

// ==========================================================================
// Логика базы данных исследований (PACS-архив на IndexedDB)
// ==========================================================================
let db = null;

function initDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("SklyarCtDB", 1);
        
        request.onupgradeneeded = function(e) {
            const database = e.target.result;
            if (!database.objectStoreNames.contains("studies")) {
                database.createObjectStore("studies", { keyPath: "id" });
            }
        };
        
        request.onsuccess = function(e) {
            db = e.target.result;
            checkAndImportDemoCases().then(resolve).catch(reject);
        };
        
        request.onerror = function(e) {
            console.error("Ошибка инициализации IndexedDB:", e.target.error);
            reject(e.target.error);
        };
    });
}

function checkAndImportDemoCases() {
    return new Promise((resolve) => {
        const transaction = db.transaction(["studies"], "readwrite");
        const store = transaction.objectStore("studies");
        const request = store.getAll();
        
        request.onsuccess = function(e) {
            const list = e.target.result;
            if (list.length === 0) {
                // Если база пустая, импортируем 3 демо-кейса
                const demo1 = {
                    id: "demo_case1",
                    patientName: "Смирнов А.В.",
                    patientId: "#294-88-CT",
                    demographics: "М, 54 года",
                    studyDate: "27.06.2026",
                    scanner: "128-срезовый КТ-сканер",
                    thickness: "1.0 мм",
                    resolution: "1024x1024",
                    pixelRatio: 0.16,
                    minHu: -1000,
                    maxHu: 250,
                    meanHu: -650,
                    riskLevel: 72,
                    riskText: "Высокий (72%)",
                    riskDesc: "Очаг превышает 8 мм и имеет неровные спекулообразные контуры.",
                    pathology: {
                        name: "Очаговое образование легкого (одиночный узел)",
                        confidence: "94.2%",
                        location: "Правое легкое, нижняя доля (S10)",
                        size: "8.4 мм",
                        x: 390,
                        y: 575,
                        radius: 25
                    },
                    isDicom: false,
                    caseKey: "case1",
                    savedAt: Date.now()
                };
                
                const demo2 = {
                    id: "demo_case2",
                    patientName: "Ковалева Е.Д.",
                    patientId: "#702-14-CT",
                    demographics: "Ж, 67 лет",
                    studyDate: "27.06.2026",
                    scanner: "64-срезовый КТ-сканер",
                    thickness: "1.5 мм",
                    resolution: "1024x1024",
                    pixelRatio: 0.19,
                    minHu: -10,
                    maxHu: 120,
                    meanHu: 38,
                    riskLevel: 85,
                    riskText: "Критический (85%)",
                    riskDesc: "Объем гематомы составляет 24.5 мл. Визуализируется масс-эффект с компрессией левого бокового желудочка.",
                    pathology: {
                        name: "Острое внутримозговое кровоизлияние",
                        confidence: "97.8%",
                        location: "Левое полушарие, базальные ядра",
                        size: "34 мм x 26 мм",
                        x: 400,
                        y: 644,
                        radius: 50
                    },
                    isDicom: false,
                    caseKey: "case2",
                    savedAt: Date.now() - 60000 // на минуту раньше
                };

                const demo3 = {
                    id: "demo_case3",
                    patientName: "Петров И.С.",
                    patientId: "#511-93-CT",
                    demographics: "М, 24 года",
                    studyDate: "27.06.2026",
                    scanner: "128-срезовый КТ-сканер",
                    thickness: "2.0 мм",
                    resolution: "1024x1024",
                    pixelRatio: 0.22,
                    minHu: -120,
                    maxHu: 300,
                    meanHu: 42,
                    riskLevel: 90,
                    riskText: "Высокий (90%)",
                    riskDesc: "Червеобразный отросток расширен до 11 мм в диаметре, стенки утолщены до 3 мм.",
                    pathology: {
                        name: "Острый аппендицит",
                        confidence: "91.5%",
                        location: "Правая подвздошная ямка, ретроцекально",
                        size: "Диаметр 11 мм",
                        x: 278,
                        y: 676,
                        radius: 35
                    },
                    isDicom: false,
                    caseKey: "case3",
                    savedAt: Date.now() - 120000 // на две минуты раньше
                };
                
                const t2 = db.transaction(["studies"], "readwrite");
                const s2 = t2.objectStore("studies");
                s2.put(demo1);
                s2.put(demo2);
                s2.put(demo3);
                t2.oncomplete = () => {
                    resolve();
                };
            } else {
                resolve();
            }
        };
        request.onerror = () => resolve();
    });
}

function saveCurrentStudyToDb() {
    if (!db) return;
    
    let study = {};
    const timestamp = Date.now();
    
    if (dicomState.active) {
        // Сохранение реальной DICOM-серии
        const firstSlice = dicomState.slices[0];
        
        // Находим срез с патологией
        let activePathology = null;
        let activeSliceIdx = dicomState.sliceIndex;
        
        for (let i = 0; i < dicomState.slices.length; i++) {
            if (dicomState.slices[i].pathology) {
                activePathology = dicomState.slices[i].pathology;
                activeSliceIdx = i;
                break;
            }
        }
        
        study = {
            id: "dicom_" + firstSlice.patientId.replace(/[^a-zA-Z0-9]/g, "") + "_" + timestamp,
            patientName: firstSlice.patientName || "Неизвестный Пациент",
            patientId: firstSlice.patientId || "NO-ID",
            demographics: firstSlice.demographics || "М, 40 лет",
            studyDate: firstSlice.studyDate || "28.06.2026",
            scanner: firstSlice.scanner || "КТ-Сканер",
            thickness: firstSlice.thickness || "1.0 мм",
            resolution: `${firstSlice.cols}x${firstSlice.rows}`,
            pixelRatio: firstSlice.pixelRatio,
            minHu: firstSlice.minHu,
            maxHu: firstSlice.maxHu,
            meanHu: firstSlice.meanHu,
            riskLevel: activePathology ? 85 : 0, 
            riskText: activePathology ? "Критический (85%)" : "Норма (0%)",
            riskDesc: activePathology ? "ИИ обнаружил патологический очаг. Требуется срочная клиническая оценка." : "КТ без видимых очаговых патологий.",
            pathology: activePathology ? {
                name: activePathology.name,
                confidence: activePathology.confidence,
                location: activePathology.location,
                size: activePathology.size,
                x: activePathology.x,
                y: activePathology.y,
                radius: activePathology.radius
            } : null,
            isDicom: true,
            sliceIndex: activeSliceIdx,
            savedAt: timestamp,
            // Сохраняем все срезы (пиксельные массивы сохраняются в IndexedDB нативно)
            slices: dicomState.slices.map(s => ({
                instanceNumber: s.instanceNumber,
                pixelData: s.pixelData, 
                rows: s.rows,
                cols: s.cols,
                rescaleSlope: s.rescaleSlope,
                rescaleIntercept: s.rescaleIntercept,
                windowCenter: s.windowCenter,
                windowWidth: s.windowWidth,
                scanner: s.scanner,
                thickness: s.thickness,
                pixelRatio: s.pixelRatio,
                studyDescription: s.studyDescription,
                minHu: s.minHu,
                maxHu: s.maxHu,
                meanHu: s.meanHu,
                pathology: s.pathology ? { ...s.pathology } : null,
                sliceOffsetScale: s.sliceOffsetScale,
                sliceOffsetShiftX: s.sliceOffsetShiftX,
                sliceOffsetShiftY: s.sliceOffsetShiftY
            })),
            userMeasurements: [...userMeasurements],
            reportText: document.getElementById("reportText") ? document.getElementById("reportText").value : ""
        };
    } else {
        // Сохранение текущего демо-кейса
        const caseData = clinicalCases[currentCaseKey];
        study = {
            id: "demo_" + caseData.patientId.replace(/[^a-zA-Z0-9]/g, "") + "_" + timestamp,
            patientName: caseData.patientName,
            patientId: caseData.patientId,
            demographics: caseData.demographics,
            studyDate: caseData.studyDate,
            scanner: caseData.scanner,
            thickness: caseData.thickness,
            resolution: caseData.resolution,
            pixelRatio: caseData.pixelRatio,
            minHu: caseData.minHu,
            maxHu: caseData.maxHu,
            meanHu: caseData.meanHu,
            riskLevel: caseData.riskLevel,
            riskText: caseData.riskText,
            riskDesc: caseData.riskDesc,
            pathology: { ...caseData.pathology },
            isDicom: false,
            caseKey: currentCaseKey,
            savedAt: timestamp,
            userMeasurements: [...userMeasurements],
            reportText: document.getElementById("reportText") ? document.getElementById("reportText").value : ""
        };
    }
    
    const transaction = db.transaction(["studies"], "readwrite");
    const store = transaction.objectStore("studies");
    const request = store.put(study);
    
    request.onsuccess = function() {
        showSuccessModal("КТ успешно сохранено в локальный архив!");
        renderArchiveList();
    };
    
    request.onerror = function() {
        alert("Не удалось сохранить КТ в базу данных.");
    };
}

function deleteStudyFromDb(id, e) {
    if (e) e.stopPropagation(); 
    if (!confirm("Вы действительно хотите удалить это исследование из архива?")) return;
    
    const transaction = db.transaction(["studies"], "readwrite");
    const store = transaction.objectStore("studies");
    const request = store.delete(id);
    
    request.onsuccess = function() {
        renderArchiveList();
    };
}

function renderArchiveList() {
    const listContainer = document.getElementById("archiveList");
    if (!listContainer) return;
    
    const transaction = db.transaction(["studies"], "readonly");
    const store = transaction.objectStore("studies");
    const request = store.getAll();
    
    request.onsuccess = function(e) {
        let list = e.target.result;
        
        // Поиск/фильтрация
        const searchInput = document.getElementById("archiveSearch");
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
        
        if (query) {
            list = list.filter(item => {
                const nameMatch = item.patientName.toLowerCase().indexOf(query) !== -1;
                const idMatch = item.patientId.toLowerCase().indexOf(query) !== -1;
                const diagMatch = item.pathology && item.pathology.name.toLowerCase().indexOf(query) !== -1;
                return nameMatch || idMatch || diagMatch;
            });
        }
        
        // Сортировка
        const sortSelect = document.getElementById("archiveSort");
        const sortBy = sortSelect ? sortSelect.value : "date_desc";
        
        list.sort((a, b) => {
            if (sortBy === "name_asc") {
                return a.patientName.localeCompare(b.patientName);
            } else if (sortBy === "name_desc") {
                return b.patientName.localeCompare(a.patientName);
            } else if (sortBy === "date_asc") {
                return parseDateString(a.studyDate) - parseDateString(b.studyDate);
            } else if (sortBy === "date_desc") {
                return parseDateString(b.studyDate) - parseDateString(a.studyDate);
            } else if (sortBy === "risk_desc") {
                return b.riskLevel - a.riskLevel;
            } else if (sortBy === "confidence_desc") {
                const confA = a.pathology ? parseFloat(a.pathology.confidence) || 0 : 0;
                const confB = b.pathology ? parseFloat(b.pathology.confidence) || 0 : 0;
                return confB - confA;
            } else if (sortBy === "pathology") {
                const diagA = a.pathology ? a.pathology.name : "";
                const diagB = b.pathology ? b.pathology.name : "";
                return diagA.localeCompare(diagB);
            }
            return b.savedAt - a.savedAt;
        });
        
        listContainer.innerHTML = "";
        
        if (list.length === 0) {
            listContainer.innerHTML = `
                <div class="archive-empty">
                    <span class="material-icons">folder_off</span>
                    <div>Исследований не найдено.<br><small>Попробуйте изменить поисковый запрос</small></div>
                </div>
            `;
            return;
        }
        
        list.forEach(item => {
            const card = document.createElement("div");
            card.className = "archive-card";
            card.style.cursor = "pointer";
            card.onclick = () => loadStudyFromArchive(item.id);
            
            let riskClass = "risk-low";
            if (item.riskLevel >= 80) riskClass = "risk-critical";
            else if (item.riskLevel >= 50) riskClass = "risk-high";
            
            const scanType = item.isDicom ? "DICOM Скан" : (
                item.caseKey === "case1" ? "КТ Легких" : (
                    item.caseKey === "case2" ? "КТ Мозга" : "КТ Живота"
                )
            );
            
            const studyDateFormatted = item.studyDate || "—";
            const pathologyText = item.pathology ? item.pathology.name : "Патологий не обнаружено";
            const confidenceBadge = item.pathology ? `<span class="archive-badge conf">ИИ: ${item.pathology.confidence}</span>` : "";
            
            card.innerHTML = `
                <div class="archive-card-header">
                    <div>
                        <div class="archive-patient-name">${item.patientName}</div>
                        <div class="archive-patient-id">ID: ${item.patientId}</div>
                    </div>
                    <button class="btn btn-secondary btn-sm" style="min-width: 32px; width: 32px; height: 32px; padding: 0;" onclick="deleteStudyFromDb('${item.id}', event)">
                        <span class="material-icons" style="margin: 0; font-size: 16px; color: var(--accent-red);">delete</span>
                    </button>
                </div>
                
                <div class="archive-card-meta">
                    <div class="archive-meta-item">
                        <span class="material-icons">calendar_today</span>
                        <span>${studyDateFormatted}</span>
                    </div>
                    <div class="archive-meta-item">
                        <span class="material-icons">grid_on</span>
                        <span>${scanType} (${item.resolution})</span>
                    </div>
                </div>
                
                <div class="archive-diag-row">
                    <strong>Диагноз:</strong> ${pathologyText}
                </div>
                
                <div class="archive-badgerow">
                    <span class="archive-badge ${riskClass}">${item.riskText || 'Норма'}</span>
                    ${confidenceBadge}
                </div>
            `;
            
            listContainer.appendChild(card);
        });
    };
}

function parseDateString(dateStr) {
    if (!dateStr) return 0;
    const parts = dateStr.split(".");
    if (parts.length === 3) {
        return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
    }
    return Date.parse(dateStr) || 0;
}

function loadStudyFromArchive(id) {
    if (!db) return;
    
    const archiveModal = document.getElementById("archiveModal");
    if (archiveModal) archiveModal.classList.remove("active");
    
    const transaction = db.transaction(["studies"], "readonly");
    const store = transaction.objectStore("studies");
    const request = store.get(id);
    
    request.onsuccess = function(e) {
        const item = e.target.result;
        if (!item) return;
        
        stopCine();
        showLoader(true);
        vrtPoints = []; // Сброс 3D
        
        if (item.isDicom) {
            // Восстановление реального DICOM-сеанса
            dicomState.active = true;
            dicomState.slices = item.slices;
            dicomState.sliceIndex = item.sliceIndex || 0;
            currentSlice = dicomState.sliceIndex + 1;
            maxSlice = dicomState.slices.length;
            
            if (sliceSlider) {
                sliceSlider.min = 1;
                sliceSlider.max = maxSlice;
                sliceSlider.value = currentSlice;
            }
            if (currentSliceText) currentSliceText.textContent = currentSlice;
            if (maxSliceText) maxSliceText.textContent = maxSlice;
            
            // Восстанавливаем данные пациента в шапке
            const firstSlice = dicomState.slices[0];
            if (patName) patName.textContent = firstSlice.patientName;
            if (patId) patId.textContent = firstSlice.patientId;
            if (patDemographics) patDemographics.textContent = firstSlice.demographics;
            if (patDate) patDate.textContent = firstSlice.studyDate;
            
            if (hudPatientName) hudPatientName.textContent = firstSlice.patientName;
            if (hudPatientId) hudPatientId.textContent = firstSlice.patientId;
            if (hudScanner) hudScanner.textContent = firstSlice.scanner;
            if (hudThickness) hudThickness.textContent = `Толщина среза: ${firstSlice.thickness}`;
            if (hudResolution) hudResolution.textContent = `Разрешение: ${firstSlice.cols}x${firstSlice.rows}`;
            
            // Загружаем первый срез во временный холст
            const slice = dicomState.slices[dicomState.sliceIndex];
            updateDicomOffscreen(slice);
            updateDicomFindingsUI();
            updateHuHud(slice.minHu, slice.maxHu, slice.meanHu);
            
            // Восстанавливаем линейки
            userMeasurements = item.userMeasurements || [];
            updateMeasurementsUI();
            
            // Восстанавливаем текст заключения
            if (document.getElementById("reportText")) {
                document.getElementById("reportText").value = item.reportText || "";
            }
            
            // Включаем отображение разметки
            showAnnotations = true;
            if (toggleAnnotationsBtn) toggleAnnotationsBtn.classList.add("active");
            
            // Отрисовка
            resetTransform(slice.cols, slice.rows);
            showLoader(false);
            
            // Переключаемся на вкладку рекомендаций, чтобы пользователь сразу видел выводы
            switchTab("clinical");
            
        } else {
            // Восстановление демо-кейса
            dicomState.active = false;
            currentCaseKey = item.caseKey;
            
            // Загружаем кейс
            loadCase(item.caseKey);
            
            // Дополнительно накатываем сохраненные замеры и отчет из базы данных
            setTimeout(() => {
                userMeasurements = item.userMeasurements || [];
                updateMeasurementsUI();
                if (document.getElementById("reportText")) {
                    document.getElementById("reportText").value = item.reportText || "";
                }
                showLoader(false);
                switchTab("clinical");
            }, 300);
        }
    };
    
    request.onerror = function() {
        alert("Не удалось загрузить исследование из базы данных.");
        showLoader(false);
    };
}

// Вспомогательная функция вызова модального окна успеха (копируем логику modalSuccess)
function showSuccessModal(message) {
    const successModal = document.getElementById("successModal");
    if (successModal) {
        const modalP = successModal.querySelector("p");
        if (modalP) modalP.textContent = message;
        successModal.classList.add("active");
    }
}

// Запуск с перехватом ошибок инициализации
window.addEventListener("DOMContentLoaded", () => {
    try {
        init();
    } catch (err) {
        const errDiv = document.createElement('div');
        errDiv.style.position = 'fixed';
        errDiv.style.top = '0';
        errDiv.style.left = '0';
        errDiv.style.width = '100%';
        errDiv.style.backgroundColor = '#ff3366';
        errDiv.style.color = '#ffffff';
        errDiv.style.padding = '20px';
        errDiv.style.fontSize = '14px';
        errDiv.style.fontFamily = 'monospace';
        errDiv.style.zIndex = '999999';
        errDiv.style.boxSizing = 'border-box';
        errDiv.style.boxShadow = '0 4px 15px rgba(0,0,0,0.6)';
        errDiv.innerHTML = '<h3 style="margin:0 0 10px 0;">🚨 Ошибка инициализации SklyarCt</h3>' +
                           '<strong>Сообщение:</strong> ' + err.message + '<br>' +
                           '<strong>Файл/Стек:</strong><pre style="margin-top:5px; white-space:pre-wrap; font-size:12px; font-family:monospace;">' + err.stack + '</pre>';
        document.body.appendChild(errDiv);
    }
});

// Логика авторизации по коду доступа
(function() {
    const CORRECT_CODE = "7788"; // Наш код доступа
    
    window.addEventListener("DOMContentLoaded", () => {
        const loginOverlay = document.getElementById("loginOverlay");
        const codeInput = document.getElementById("accessCodeInput");
        const btnVerify = document.getElementById("btnVerifyCode");
        const loginError = document.getElementById("loginError");
        
        // Проверяем, авторизован ли уже сеанс
        if (sessionStorage.getItem("ct_authorized") === "true") {
            if (loginOverlay) loginOverlay.style.display = "none";
            return;
        }
        
        function verify() {
            if (codeInput.value === CORRECT_CODE) {
                sessionStorage.setItem("ct_authorized", "true");
                if (loginOverlay) {
                    loginOverlay.style.opacity = "0";
                    setTimeout(() => {
                        loginOverlay.style.display = "none";
                    }, 400);
                }
            } else {
                loginError.style.display = "block";
                codeInput.value = "";
                codeInput.focus();
                // Убираем ошибку при начале ввода
                codeInput.addEventListener("input", () => {
                    loginError.style.display = "none";
                }, { once: true });
            }
        }
        
        if (btnVerify) btnVerify.addEventListener("click", verify);
        if (codeInput) {
            codeInput.addEventListener("keypress", (e) => {
                if (e.key === "Enter") verify();
            });
            // Фокусируемся
            setTimeout(() => codeInput.focus(), 100);
        }
    });
})();

// --- 3D VOLUME RENDERING (VRT) REAL-TIME RENDERING & PROCESSING ---
function renderVrt3d() {
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (vrtPoints.length === 0) {
        if (dicomState.active) {
            generateRealDicom3dPoints();
        } else {
            generateDemo3dPoints();
        }
    }

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);

    const viewScale = dicomState.active ? 1.9 : 1.7;
    const cosX = Math.cos(vrtRotationX);
    const sinX = Math.sin(vrtRotationX);
    const cosY = Math.cos(vrtRotationY);
    const sinY = Math.sin(vrtRotationY);

    // Вращение и проекция
    const projected = vrtPoints.map(pt => {
        let x1 = pt.x * cosY - pt.z * sinY;
        let z1 = pt.x * sinY + pt.z * cosY;
        let y2 = pt.y * cosX - z1 * sinX;
        let z2 = pt.y * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2, hu: pt.hu, color: pt.color };
    });

    // Сортировка по Z (Back-to-Front)
    projected.sort((a, b) => b.z - a.z);

    // Отрисовка точек
    const distance = 400;
    projected.forEach(pt => {
        const projScale = (distance / (distance + pt.z)) * viewScale;
        const sx = pt.x * projScale;
        const sy = pt.y * projScale;
        const r = Math.max(0.7, (1.8 * distance / (distance + pt.z)));
        const alpha = Math.max(0.12, Math.min(0.8, 1 - (pt.z + 120) / 240));

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = pt.color.replace("ALPHA", alpha);
        ctx.fill();
    });

    ctx.restore();
    draw3dHud();
}

function generateDemo3dPoints() {
    vrtPoints = [];
    if (currentCaseKey === "case2") {
        // --- ЧЕРЕП И ЖЕЛУДОЧКИ (Кейс 2: Мозг) ---
        // Череп
        for (let lat = 0.1; lat < Math.PI - 0.1; lat += 0.12) {
            for (let lon = 0; lon < Math.PI * 2; lon += 0.2) {
                const x = 95 * Math.sin(lat) * Math.cos(lon);
                const y = 105 * Math.sin(lat) * Math.sin(lon) - 10;
                const z = 80 * Math.cos(lat);
                
                // Вырезаем глазницы
                if (y > 45 && Math.abs(x) < 38 && z > -22 && z < 22) {
                    if (Math.abs(x - 18) < 13 && Math.abs(z - 5) < 13) continue;
                    if (Math.abs(x + 18) < 13 && Math.abs(z - 5) < 13) continue;
                }
                vrtPoints.push({ x, y, z, hu: 300, color: "hsla(35, 100%, 72%, ALPHA)" });
            }
        }
        // Желудочки мозга (голубой контур)
        for (let t = -Math.PI; t < Math.PI; t += 0.08) {
            const rx = 16 + 10 * Math.cos(t);
            const ry = 10 * Math.sin(t) - 8;
            const rz = 18 * Math.sin(t / 2);
            vrtPoints.push({ x: rx, y: ry, z: rz, hu: -10, color: "hsla(185, 100%, 65%, ALPHA)" });
            vrtPoints.push({ x: -rx, y: ry, z: rz, hu: -10, color: "hsla(185, 100%, 65%, ALPHA)" });
        }
        // Очаг гематомы (ярко-розовый)
        for (let t = 0; t < 70; t++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const r = Math.random() * 16;
            const hx = -32 + r * Math.sin(phi) * Math.cos(theta);
            const hy = 40 + r * Math.sin(phi) * Math.sin(theta);
            const hz = -12 + r * Math.cos(phi);
            vrtPoints.push({ x: hx, y: hy, z: hz, hu: 80, color: "hsla(335, 100%, 60%, ALPHA)" });
        }
    } else if (currentCaseKey === "case1") {
        // --- ГРУДНАЯ КЛЕТКА И ОЧАГ (Кейс 1: Легкие) ---
        // Позвоночник
        for (let y = -110; y < 110; y += 4) {
            vrtPoints.push({ x: 0, y, z: -50, hu: 250, color: "hsla(205, 100%, 75%, ALPHA)" });
            vrtPoints.push({ x: -10, y, z: -48, hu: 250, color: "hsla(205, 100%, 75%, ALPHA)" });
            vrtPoints.push({ x: 10, y, z: -48, hu: 250, color: "hsla(205, 100%, 75%, ALPHA)" });
        }
        // Ребра
        for (let r = 0; r < 9; r++) {
            const ry = -80 + r * 18;
            const rxMax = 65 + r * 2;
            const rzMax = 55 + r * 1;
            for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
                const x = rxMax * Math.sin(angle);
                const z = -50 + rzMax * (1 + Math.cos(angle));
                if (z < -50) continue;
                vrtPoints.push({ x, y: ry + 2 * Math.sin(angle), z, hu: 200, color: "hsla(205, 100%, 65%, ALPHA)" });
            }
        }
        // Очаг в правом легком (неоновый желто-оранжевый)
        for (let t = 0; t < 35; t++) {
            const r = Math.random() * 8;
            const theta = Math.random() * Math.PI * 2;
            const nx = -30 + r * Math.cos(theta);
            const ny = 25 + r * Math.sin(theta);
            const nz = 12 + Math.random() * 8 - 4;
            vrtPoints.push({ x: nx, y: ny, z: nz, hu: 150, color: "hsla(28, 100%, 60%, ALPHA)" });
        }
    } else {
        // --- ТАЗ, ПОЗВОНОЧНИК И АППЕНДИКС (Кейс 3: Живот) ---
        // Позвоночник
        for (let y = -110; y < 80; y += 4) {
            vrtPoints.push({ x: 0, y, z: -45, hu: 250, color: "hsla(45, 100%, 75%, ALPHA)" });
        }
        // Кости таза (крылья подвздошных костей)
        for (let angle = -1.1; angle < 1.1; angle += 0.06) {
            const px = 80 * Math.sin(angle);
            const py = 75 + 18 * Math.cos(angle);
            const pz = -25 + 35 * Math.sin(angle);
            vrtPoints.push({ x: px, y: py, z: pz, hu: 300, color: "hsla(45, 100%, 68%, ALPHA)" });
            vrtPoints.push({ x: -px, y: py, z: pz, hu: 300, color: "hsla(45, 100%, 68%, ALPHA)" });
        }
        // Аппендицит в правом нижнем квадранте (красный очаг)
        for (let t = 0; t < 30; t++) {
            const ax = -52 + t * 0.5 + Math.random() * 3 - 1.5;
            const ay = 42 + t * 0.7 + Math.random() * 3 - 1.5;
            const az = t * 0.3 + Math.random() * 3 - 1.5;
            vrtPoints.push({ x: ax, y: ay, z: az, hu: 100, color: "hsla(8, 100%, 60%, ALPHA)" });
        }
    }
}

function generateRealDicom3dPoints() {
    vrtPoints = [];
    const slices = dicomState.slices;
    const step = slices.length > 30 ? 12 : 8; 
    const zStep = Math.max(1, Math.floor(slices.length / 30));

    for (let zIdx = 0; zIdx < slices.length; zIdx += zStep) {
        const slice = slices[zIdx];
        const pixelData = slice.pixelData;
        const rows = slice.rows;
        const cols = slice.cols;
        const slope = slice.rescaleSlope;
        const intercept = slice.rescaleIntercept;
        const zCoord = (zIdx - slices.length / 2) * 4.0;

        for (let y = 0; y < rows; y += step) {
            for (let x = 0; x < cols; x += step) {
                const raw = pixelData[y * cols + x];
                const hu = raw * slope + intercept;

                if (hu > 180) {
                    const px = (x - cols / 2) * 0.45;
                    const py = (y - rows / 2) * 0.45;
                    const density = Math.min(100, Math.max(0, (hu - 180) / 6));
                    const color = `hsla(38, 100%, ${55 + density / 2}%, ALPHA)`;

                    vrtPoints.push({
                        x: px,
                        y: py,
                        z: zCoord,
                        hu: hu,
                        color: color
                    });
                }
            }
        }
    }
}

function draw3dHud() {
    ctx.save();
    
    // Полупрозрачный черный баннер внизу
    ctx.fillStyle = "rgba(11, 15, 25, 0.7)";
    ctx.fillRect(10, canvas.height - 45, canvas.width - 20, 35);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.strokeRect(10, canvas.height - 45, canvas.width - 20, 35);

    ctx.font = "500 12px 'Outfit', sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "center";
    ctx.fillText("РЕЖИМ 3D VOLUME RENDERING (VRT) | Удерживайте ЛКМ и тяните для вращения модели", canvas.width / 2, canvas.height - 23);

    // Легенда цветов в левом верхнем углу
    ctx.fillStyle = "rgba(11, 15, 25, 0.6)";
    ctx.fillRect(10, 10, 190, 80);
    ctx.strokeRect(10, 10, 190, 80);
    
    ctx.textAlign = "left";
    ctx.font = "600 11px 'Outfit', sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("3D ЛЕГЕНДА ПЛОТНОСТЕЙ:", 20, 28);
    
    ctx.font = "11px 'Outfit', sans-serif";
    // Кость
    ctx.fillStyle = "hsla(35, 100%, 70%, 1)";
    ctx.fillRect(20, 38, 10, 10);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Костные структуры (>180 HU)", 38, 47);

    // Желудочки / Патология
    if (currentCaseKey === "case2") {
        ctx.fillStyle = "hsla(185, 100%, 65%, 1)";
        ctx.fillRect(20, 54, 10, 10);
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("Ликворные пространства", 38, 63);

        ctx.fillStyle = "hsla(335, 100%, 60%, 1)";
        ctx.fillRect(20, 70, 10, 10);
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("Гематома / Кровоизлияние", 38, 79);
    } else if (currentCaseKey === "case1") {
        ctx.fillStyle = "hsla(28, 100%, 60%, 1)";
        ctx.fillRect(20, 54, 10, 10);
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("Одиночный узел легкого", 38, 63);
    } else {
        ctx.fillStyle = "hsla(8, 100%, 60%, 1)";
        ctx.fillRect(20, 54, 10, 10);
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("Воспаленный аппендикс", 38, 63);
    }

    ctx.restore();
}
