import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@undertracker.ru";
  const adminPassword =
    process.env.ADMIN_PASSWORD || "ChangeMe_Undertracker2026!";
  const adminName = process.env.ADMIN_NAME || "Главный редактор";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { name: adminName, passwordHash },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: "ADMIN",
    },
  });

  const existingArtists = await prisma.artist.count();
  if (existingArtists > 0) {
    console.log(
      "База данных уже содержит артистов — повторное заполнение демо-данными пропущено."
    );
    return;
  }

  const genresData = [
    {
      name: "Рэп",
      slug: "rap",
      description:
        "Текстоцентричная русскоязычная сцена: от классического бум-бэпа до мрачного сторителлинга.",
      accentColor: "#8B1E2D",
      sortOrder: 1,
    },
    {
      name: "Хип-хоп",
      slug: "hip-hop",
      description:
        "Современный грув, продюсерские эксперименты и пересечение уличной культуры с новой электроникой.",
      accentColor: "#B52A3A",
      sortOrder: 2,
    },
    {
      name: "Трэп",
      slug: "trap",
      description:
        "Тяжёлый бас 808, плотный саунд-дизайн и атмосфера ночного мегаполиса.",
      accentColor: "#9E2334",
      sortOrder: 3,
    },
    {
      name: "Поп",
      slug: "pop",
      description:
        "Актуальная альтернативная поп-музыка с сильной мелодикой и авторским продакшеном.",
      accentColor: "#A83246",
      sortOrder: 4,
    },
    {
      name: "Рок",
      slug: "rock",
      description:
        "Гитарная сцена новой волны: тяжёлые риффы, живая энергетика и индустриальное звучание.",
      accentColor: "#7E1A28",
      sortOrder: 5,
    },
    {
      name: "Альтернатива",
      slug: "alternative",
      description:
        "Музыка на стыке жанров — смешение электроники, гитар и нестандартной ритмики.",
      accentColor: "#8B1E2D",
      sortOrder: 6,
    },
    {
      name: "R&B",
      slug: "rnb",
      description:
        "Чувственный вокал, глубокий грув и тёплая аналоговая эстетика ночного R&B.",
      accentColor: "#9A283B",
      sortOrder: 7,
    },
    {
      name: "Электронная музыка",
      slug: "electronic",
      description:
        "Синтезаторные ландшафты, брейкбит, дарк-синт и клубный андеграунд.",
      accentColor: "#B52A3A",
      sortOrder: 8,
    },
    {
      name: "Инди",
      slug: "indie",
      description:
        "Независимые артисты с камерным звучанием, искренней лирикой и авторским подходом.",
      accentColor: "#8C2D3B",
      sortOrder: 9,
    },
    {
      name: "Пост-панк",
      slug: "post-punk",
      description:
        "Холодный бас, реверберация бетонных кварталов и меланхоличная романтика.",
      accentColor: "#6F1723",
      sortOrder: 10,
    },
  ];

  const genres: Record<string, string> = {};
  for (const g of genresData) {
    const created = await prisma.genre.create({ data: g });
    genres[g.slug] = created.id;
  }

  const severny = await prisma.artist.create({
    data: {
      name: "СЕВЕРНЫЙ ШУМ",
      slug: "severny-shum",
      city: "Москва",
      shortDescription:
        "Демо-артист: холодный пост-панк и альтернатива на стыке аналоговых синтезаторов и гитар.",
      biography:
        "Демонстрационный профиль проекта «СЕВЕРНЫЙ ШУМ» создан для показа возможностей каталога UNDERTRACKER. Вымышленный коллектив объединяет плотный бас, драм-машины в духе восьмидесятых и мрачную русскоязычную лирику о ночных магистралях.\n\nВы можете полностью изменить или удалить этот профиль в административной панели /admin.",
      avatarUrl: "/demo/artist-severny-avatar.svg",
      cardBackgroundUrl: "/demo/artist-severny-bg.svg",
      cardOverlayOpacity: 66,
      heroBackgroundUrl: "/demo/artist-severny-bg.svg",
      sortOrder: 1,
      isPublished: true,
      isDemo: true,
      genres: {
        create: [
          { genreId: genres["post-punk"] },
          { genreId: genres["alternative"] },
          { genreId: genres["indie"] },
        ],
      },
      platformLinks: {
        create: [
          {
            platform: "YANDEX_MUSIC",
            url: "https://music.yandex.ru",
            sortOrder: 1,
          },
          { platform: "VK_MUSIC", url: "https://vk.com/audio", sortOrder: 2 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 3 },
          {
            platform: "APPLE_MUSIC",
            url: "https://music.apple.com",
            sortOrder: 4,
          },
        ],
      },
      socialLinks: {
        create: [
          { platform: "TELEGRAM", url: "https://t.me/undertracker_demo", sortOrder: 1 },
          { platform: "VK", url: "https://vk.com", sortOrder: 2 },
          { platform: "YOUTUBE", url: "https://youtube.com", sortOrder: 3 },
        ],
      },
    },
  });

  const kairat = await prisma.artist.create({
    data: {
      name: "КАЙРАТ ВЕКТОР",
      slug: "kairat-vektor",
      city: "Санкт-Петербург",
      shortDescription:
        "Демо-артист: техничный хип-хоп с кинематографичными сэмплами и жёсткой ритмикой.",
      biography:
        "Демонстрационный профиль исполнителя «КАЙРАТ ВЕКТОР». Иллюстрирует оформление страницы рэп- и хип-хоп-артиста в редакции UNDERTRACKER: крупная обложка, дискография, совместные релизы и ссылки на площадки.\n\nВсе тексты и метаданные в этом профиле являются тестовыми.",
      avatarUrl: "/demo/artist-kairat-avatar.svg",
      cardBackgroundUrl: "/demo/artist-kairat-bg.svg",
      cardOverlayOpacity: 62,
      heroBackgroundUrl: "/demo/artist-kairat-bg.svg",
      sortOrder: 2,
      isPublished: true,
      isDemo: true,
      genres: {
        create: [
          { genreId: genres["rap"] },
          { genreId: genres["hip-hop"] },
          { genreId: genres["trap"] },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 2 },
          { platform: "VK_MUSIC", url: "https://vk.com/audio", sortOrder: 3 },
          { platform: "YOUTUBE_MUSIC", url: "https://music.youtube.com", sortOrder: 4 },
        ],
      },
      socialLinks: {
        create: [
          { platform: "TELEGRAM", url: "https://t.me/undertracker_demo", sortOrder: 1 },
          { platform: "YOUTUBE", url: "https://youtube.com", sortOrder: 2 },
          { platform: "TIKTOK", url: "https://tiktok.com", sortOrder: 3 },
        ],
      },
    },
  });

  const mira = await prisma.artist.create({
    data: {
      name: "МИРА НОЛА",
      slug: "mira-nola",
      city: "Москва",
      shortDescription:
        "Демо-артист: атмосферный R&B, глубокий вокал и неоновый электронный саунд.",
      biography:
        "Демонстрационный профиль певицы и продюсера «МИРА НОЛА». Показывает работу карточек и страниц с акцентом на R&B, альтернативный поп и электронику.\n\nПрофиль легко редактируется в разделе /admin: можно заменить аватар, загрузить свои обои и привязать новые релизы.",
      avatarUrl: "/demo/artist-mira-avatar.svg",
      cardBackgroundUrl: "/demo/artist-mira-bg.svg",
      cardOverlayOpacity: 64,
      heroBackgroundUrl: "/demo/artist-mira-bg.svg",
      sortOrder: 3,
      isPublished: true,
      isDemo: true,
      genres: {
        create: [
          { genreId: genres["rnb"] },
          { genreId: genres["pop"] },
          { genreId: genres["electronic"] },
        ],
      },
      platformLinks: {
        create: [
          { platform: "APPLE_MUSIC", url: "https://music.apple.com", sortOrder: 1 },
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 2 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 3 },
        ],
      },
      socialLinks: {
        create: [
          { platform: "TELEGRAM", url: "https://t.me/undertracker_demo", sortOrder: 1 },
          { platform: "INSTAGRAM", url: "https://instagram.com", sortOrder: 2 },
          { platform: "VK", url: "https://vk.com", sortOrder: 3 },
        ],
      },
    },
  });

  const granit = await prisma.artist.create({
    data: {
      name: "ГРАНИТ И ПЕПЕЛ",
      slug: "granit-i-pepel",
      city: "Екатеринбург",
      shortDescription:
        "Демо-артист: уральский альтернативный рок с индустриальной плотностью звука.",
      biography:
        "Демонстрационный профиль группы «ГРАНИТ И ПЕПЕЛ». Представляет тяжёлую альтернативную сцену в каталоге UNDERTRACKER.\n\nСодержит пример тестовой дискографии и совместных работ.",
      avatarUrl: "/demo/artist-granit-avatar.svg",
      cardBackgroundUrl: "/demo/artist-granit-bg.svg",
      cardOverlayOpacity: 70,
      heroBackgroundUrl: "/demo/artist-granit-bg.svg",
      sortOrder: 4,
      isPublished: true,
      isDemo: true,
      genres: {
        create: [
          { genreId: genres["rock"] },
          { genreId: genres["alternative"] },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "VK_MUSIC", url: "https://vk.com/audio", sortOrder: 2 },
          { platform: "BANDCAMP", url: "https://bandcamp.com", sortOrder: 3 },
        ],
      },
      socialLinks: {
        create: [
          { platform: "VK", url: "https://vk.com", sortOrder: 1 },
          { platform: "YOUTUBE", url: "https://youtube.com", sortOrder: 2 },
        ],
      },
    },
  });

  const taiga = await prisma.artist.create({
    data: {
      name: "ТАЙГА 808",
      slug: "taiga-808",
      city: "Новосибирск",
      shortDescription:
        "Демо-артист: сибирский дарк-трэп, эксперименты с брейкбитом и басовым саундом.",
      biography:
        "Демонстрационный профиль электронного продюсера и трэп-артиста «ТАЙГА 808».",
      avatarUrl: "/demo/artist-taiga-avatar.svg",
      cardBackgroundUrl: "/demo/artist-taiga-bg.svg",
      cardOverlayOpacity: 68,
      heroBackgroundUrl: "/demo/artist-taiga-bg.svg",
      sortOrder: 5,
      isPublished: true,
      isDemo: true,
      genres: {
        create: [
          { genreId: genres["trap"] },
          { genreId: genres["electronic"] },
          { genreId: genres["hip-hop"] },
        ],
      },
      platformLinks: {
        create: [
          { platform: "SOUNDCLOUD", url: "https://soundcloud.com", sortOrder: 1 },
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 2 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 3 },
        ],
      },
      socialLinks: {
        create: [
          { platform: "TELEGRAM", url: "https://t.me/undertracker_demo", sortOrder: 1 },
          { platform: "TIKTOK", url: "https://tiktok.com", sortOrder: 2 },
        ],
      },
    },
  });

  // Артист без кастомных обоев — демонстрирует аккуратный fallback карточки
  const sonya = await prisma.artist.create({
    data: {
      name: "СОНЯ ВЕРБА",
      slug: "sonya-verba",
      city: "Казань",
      shortDescription:
        "Демо-артист (без кастомного фона карточки): камерный инди-поп и мягкий R&B.",
      biography:
        "Демонстрационный профиль «СОНЯ ВЕРБА» специально создан без индивидуального фонового изображения карточки, чтобы показать корректный запасной стиль оформления каталога.",
      avatarUrl: "/demo/artist-sonya-avatar.svg",
      cardBackgroundUrl: null,
      cardOverlayOpacity: 65,
      heroBackgroundUrl: null,
      sortOrder: 6,
      isPublished: true,
      isDemo: true,
      genres: {
        create: [
          { genreId: genres["indie"] },
          { genreId: genres["pop"] },
          { genreId: genres["rnb"] },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "APPLE_MUSIC", url: "https://music.apple.com", sortOrder: 2 },
        ],
      },
      socialLinks: {
        create: [
          { platform: "TELEGRAM", url: "https://t.me/undertracker_demo", sortOrder: 1 },
          { platform: "VK", url: "https://vk.com", sortOrder: 2 },
        ],
      },
    },
  });

  // Создаём демонстрационные релизы
  await prisma.release.create({
    data: {
      title: "БЕТОН И СИГНАЛЫ",
      slug: "beton-i-signaly",
      type: "ALBUM",
      coverUrl: "/demo/release-beton.svg",
      releaseDate: new Date("2026-09-18"),
      description:
        "Демонстрационный полноформатный альбом «СЕВЕРНЫЙ ШУМ». Восемь композиций на стыке холодного пост-панка, индустриальной перкуссии и мрачной городской лирики.",
      labelName: "UNDERTRACKER DEMO RECORDS",
      extraMetadata: JSON.stringify([
        { key: "Формат записи", value: "Аналоговый синт + живой бас" },
        { key: "Каталожный номер", value: "UT-DEMO-001" },
      ]),
      sortOrder: 1,
      isFeatured: true,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: severny.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
        ],
      },
      genres: {
        create: [
          { genreId: genres["post-punk"] },
          { genreId: genres["alternative"] },
        ],
      },
      tracks: {
        create: [
          { number: 1, title: "Нулевой километр", duration: "03:18", isExplicit: false },
          { number: 2, title: "Красная ветка", duration: "03:42", isExplicit: false },
          { number: 3, title: "Стеклянный двор", duration: "04:05", isExplicit: false },
          { number: 4, title: "Ночной передатчик", duration: "03:51", featuringText: "feat. МИРА НОЛА", isExplicit: false },
          { number: 5, title: "Промзона-4", duration: "04:19", isExplicit: true },
        ],
      },
      credits: {
        create: [
          { role: "PRODUCER", personName: "Артём Соколов (Demo)", sortOrder: 1 },
          { role: "COMPOSER", personName: "СЕВЕРНЫЙ ШУМ", sortOrder: 2 },
          { role: "LYRICIST", personName: "Илья Морозов (Demo)", sortOrder: 3 },
          { role: "MIXING", personName: "Студия «Монолит» (Demo)", sortOrder: 4 },
          { role: "MASTERING", personName: "Максим Ветров (Demo)", sortOrder: 5 },
          { role: "COVER_ART", personName: "UT Editorial Lab", sortOrder: 6 },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "VK_MUSIC", url: "https://vk.com/audio", sortOrder: 2 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 3 },
          { platform: "APPLE_MUSIC", url: "https://music.apple.com", sortOrder: 4 },
        ],
      },
      externalLinks: {
        create: [
          { label: "Аннотация и тексты (Демо)", url: "https://undertracker.ru", sortOrder: 1 },
        ],
      },
    },
  });

  await prisma.release.create({
    data: {
      title: "НЕВСКИЙ ТРАНЗИТ",
      slug: "nevskiy-tranzit",
      type: "EP",
      coverUrl: "/demo/release-nevskiy.svg",
      releaseDate: new Date("2026-10-12"),
      description:
        "Демонстрационный мини-альбом КАЙРАТ ВЕКТОР при участии ТАЙГА 808. Жёсткая драм-секция, перегруженный бас и острые куплеты о ночном Петербурге.",
      labelName: "NEVA UNDERGROUND (DEMO)",
      sortOrder: 2,
      isFeatured: true,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: kairat.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
          {
            artistId: taiga.id,
            role: "FEATURED",
            isFeaturedOnCard: true,
            sortOrder: 2,
          },
        ],
      },
      genres: {
        create: [
          { genreId: genres["rap"] },
          { genreId: genres["hip-hop"] },
          { genreId: genres["trap"] },
        ],
      },
      tracks: {
        create: [
          { number: 1, title: "Интро на Литейном", duration: "02:14", isExplicit: true },
          { number: 2, title: "Вектор тяги", duration: "03:08", isExplicit: true },
          { number: 3, title: "Мосты разведены", duration: "03:34", featuringText: "feat. ТАЙГА 808", isExplicit: true },
          { number: 4, title: "Чёрный асфальт", duration: "02:56", isExplicit: false },
        ],
      },
      credits: {
        create: [
          { role: "PRODUCER", personName: "ТАЙГА 808", sortOrder: 1 },
          { role: "LYRICIST", personName: "КАЙРАТ ВЕКТОР", sortOrder: 2 },
          { role: "MIXING", personName: "Дмитрий Карпов (Demo)", sortOrder: 3 },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 2 },
          { platform: "VK_MUSIC", url: "https://vk.com/audio", sortOrder: 3 },
        ],
      },
    },
  });

  await prisma.release.create({
    data: {
      title: "КРАСНЫЙ НЕОН",
      slug: "krasny-neon",
      type: "ALBUM",
      coverUrl: "/demo/release-neon.svg",
      releaseDate: new Date("2026-11-04"),
      description:
        "Демонстрационный альбом МИРА НОЛА: ночной R&B, тёплые аналоговые пэды и кинематографичная электроника.",
      labelName: "VELVET SOUND (DEMO)",
      sortOrder: 3,
      isFeatured: true,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: mira.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
          {
            artistId: severny.id,
            role: "FEATURED",
            isFeaturedOnCard: false,
            sortOrder: 2,
          },
        ],
      },
      genres: {
        create: [
          { genreId: genres["rnb"] },
          { genreId: genres["electronic"] },
          { genreId: genres["pop"] },
        ],
      },
      tracks: {
        create: [
          { number: 1, title: "Огни Садового", duration: "03:12", isExplicit: false },
          { number: 2, title: "Красный неон", duration: "03:45", isExplicit: false },
          { number: 3, title: "Без адреса", duration: "03:28", featuringText: "feat. СЕВЕРНЫЙ ШУМ", isExplicit: false },
          { number: 4, title: "Тихий эфир", duration: "04:01", isExplicit: false },
        ],
      },
      credits: {
        create: [
          { role: "PRODUCER", personName: "МИРА НОЛА", sortOrder: 1 },
          { role: "COMPOSER", personName: "МИРА НОЛА", sortOrder: 2 },
          { role: "MASTERING", personName: "Никита Крылов (Demo)", sortOrder: 3 },
        ],
      },
      platformLinks: {
        create: [
          { platform: "APPLE_MUSIC", url: "https://music.apple.com", sortOrder: 1 },
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 2 },
          { platform: "SPOTIFY", url: "https://open.spotify.com", sortOrder: 3 },
        ],
      },
    },
  });

  await prisma.release.create({
    data: {
      title: "РУДА И ПЛАМЯ",
      slug: "ruda-i-plamya",
      type: "ALBUM",
      coverUrl: "/demo/release-ruda.svg",
      releaseDate: new Date("2026-06-21"),
      description:
        "Демонстрационный рок-альбом от уральского проекта ГРАНИТ И ПЕПЕЛ.",
      labelName: "URAL HEAVY (DEMO)",
      sortOrder: 4,
      isFeatured: true,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: granit.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
        ],
      },
      genres: {
        create: [
          { genreId: genres["rock"] },
          { genreId: genres["alternative"] },
        ],
      },
      tracks: {
        create: [
          { number: 1, title: "Стальной горизонт", duration: "04:12", isExplicit: false },
          { number: 2, title: "Пепел цехов", duration: "03:54", isExplicit: false },
          { number: 3, title: "Обратный отсчёт", duration: "03:39", isExplicit: false },
        ],
      },
      credits: {
        create: [
          { role: "PRODUCER", personName: "ГРАНИТ И ПЕПЕЛ", sortOrder: 1 },
          { role: "MIXING", personName: "Павел Руднев (Demo)", sortOrder: 2 },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "BANDCAMP", url: "https://bandcamp.com", sortOrder: 2 },
        ],
      },
    },
  });

  await prisma.release.create({
    data: {
      title: "МЕРЗЛОТА",
      slug: "merzlota",
      type: "MIXTAPE",
      coverUrl: "/demo/release-merzlota.svg",
      releaseDate: new Date("2026-08-05"),
      description:
        "Демонстрационный микстейп продюсера ТАЙГА 808 с участием КАЙРАТ ВЕКТОР.",
      labelName: "SIBERIA 808 (DEMO)",
      sortOrder: 5,
      isFeatured: false,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: taiga.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
          {
            artistId: kairat.id,
            role: "FEATURED",
            isFeaturedOnCard: false,
            sortOrder: 2,
          },
        ],
      },
      genres: {
        create: [
          { genreId: genres["trap"] },
          { genreId: genres["electronic"] },
        ],
      },
      tracks: {
        create: [
          { number: 1, title: "Минус сорок", duration: "02:44", isExplicit: false },
          { number: 2, title: "Обь-река 808", duration: "03:11", featuringText: "feat. КАЙРАТ ВЕКТОР", isExplicit: true },
          { number: 3, title: "Снежный саб", duration: "03:20", isExplicit: false },
        ],
      },
      platformLinks: {
        create: [
          { platform: "SOUNDCLOUD", url: "https://soundcloud.com", sortOrder: 1 },
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 2 },
        ],
      },
    },
  });

  await prisma.release.create({
    data: {
      title: "СТЕКЛЯННЫЙ ДВОР (SINGLE)",
      slug: "steklyanny-dvor-single",
      type: "SINGLE",
      coverUrl: "/demo/release-dvor.svg",
      releaseDate: new Date("2026-05-14"),
      description: "Лид-сингл к альбому «Бетон и сигналы» (демо-релиз).",
      sortOrder: 6,
      isFeatured: false,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: severny.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
        ],
      },
      genres: {
        create: [{ genreId: genres["post-punk"] }],
      },
      tracks: {
        create: [
          { number: 1, title: "Стеклянный двор", duration: "04:05", isExplicit: false },
          { number: 2, title: "Стеклянный двор (Dub Mix)", duration: "04:48", isExplicit: false },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "VK_MUSIC", url: "https://vk.com/audio", sortOrder: 2 },
        ],
      },
    },
  });

  await prisma.release.create({
    data: {
      title: "ТИХАЯ ВОЛНА",
      slug: "tihaya-volna",
      type: "EP",
      coverUrl: "/demo/release-volna.svg",
      releaseDate: new Date("2026-07-09"),
      description:
        "Демонстрационный EP СОНЯ ВЕРБА: тёплое акустическое инди и минималистичные синтезаторы.",
      sortOrder: 7,
      isFeatured: false,
      isPublished: true,
      isDemo: true,
      artists: {
        create: [
          {
            artistId: sonya.id,
            role: "PRIMARY",
            isFeaturedOnCard: true,
            sortOrder: 1,
          },
        ],
      },
      genres: {
        create: [
          { genreId: genres["indie"] },
          { genreId: genres["pop"] },
        ],
      },
      tracks: {
        create: [
          { number: 1, title: "Бумажные окна", duration: "03:02", isExplicit: false },
          { number: 2, title: "Тихая волна", duration: "03:29", isExplicit: false },
          { number: 3, title: "Утро на крыше", duration: "02:58", isExplicit: false },
        ],
      },
      platformLinks: {
        create: [
          { platform: "YANDEX_MUSIC", url: "https://music.yandex.ru", sortOrder: 1 },
          { platform: "APPLE_MUSIC", url: "https://music.apple.com", sortOrder: 2 },
        ],
      },
    },
  });

  console.log("UNDERTRACKER: демонстрационные данные и администратор успешно созданы.");
}

main()
  .catch((err) => {
    console.error("Ошибка при инициализации БД:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
