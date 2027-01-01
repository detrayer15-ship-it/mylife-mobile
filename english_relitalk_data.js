/* ============================================================================
 * 🇬🇧 ENGLISH • RELITALK YOUNG CHAMPIONS + READING LIBRARY + PODCASTS + VOCAB
 * Complete structured study base extracted from Daniyal's ReLiTalk course
 * Designed for smooth, pain-free progression: Level 2 -> Level 3 -> B1 -> IELTS
 * ============================================================================ */
(function () {
  'use strict';

  const RELITALK_URLS = {
    cabinet: 'https://lms.relitalk.com/cabinet/student/lessons',
    currentLesson: 'https://lms.relitalk.com/marathon/101493/lesson/1549221?pupil=3270711',
    words: 'https://lms.relitalk.com/cabinet/student/words/to-learn'
  };

  // =========================================================================
  // 1. YOUNG CHAMPIONS ROADMAP (4 LEVELS • 153 LESSONS + TESTS)
  // Pre-marked completed matching student's cabinet progress (37 completed)
  // =========================================================================
  const COURSE_LEVELS = [
    {
      id: 'beginner',
      title: 'Beginner',
      subtitle: 'Алфавит, база, числа, рутина, базовые фразы',
      badge: 'A0 → A1',
      defaultDoneCount: 30,
      lessons: [
        'Урок 1. Learning English alphabet and numbers from 0-20',
        'Урок 2. People and things. A/an nouns. Plurals',
        'Урок 3. Countries and nationalities. Numbers 20-100',
        'Урок 4. Jobs',
        'Урок 5. Days of the week. Months. Seasons. Colours',
        'Урок 6. Learning English Adjectives',
        'Тест 1. Result from 1–6 classes',
        'Урок 7. My family',
        'Урок 8. Food and drinks. Part 1',
        'Урок 9. Food and drinks. Part 2',
        'Урок 10. Talking about my life, study and hobby',
        'Урок 11. My free time',
        'Урок 12. Talking about my daily routine',
        'Урок 13. Learning the time phrases with on/in/at',
        'Тест 2. Result from 7–13 classes',
        'Урок 14. Talking about my hometown',
        'Урок 15. Clothes and object pronouns',
        'Урок 16. Abilities',
        'Урок 17. Asking for and giving directions',
        'Урок 18. Talking about things people can do online',
        'Тест 3. Result from 14–18 classes',
        'Урок 19. Learning Adjectives (Part 2)',
        'Урок 20. Transport',
        'Урок 21. Holiday Activities',
        'Урок 22. Buying Train Tickets',
        'Тест 4. Result from 19–22 classes',
        'Урок 23. Question Words',
        'Урок 24. Future Teen Plans',
        'Урок 25. Feelings',
        'Тест 5. Result from 23–25 classes'
      ]
    },
    {
      id: 'level2',
      title: 'Level 2',
      subtitle: 'Твой текущий уровень: бытовые темы, Past Simple, Present Continuous',
      badge: 'A1 → A2',
      defaultDoneCount: 7,
      lessons: [
        'Урок 1. Learning countries and nationalities',
        'Урок 2. Learning the jobs',
        'Урок 3. Asking for personal details',
        'Урок 4. Family',
        'Урок 5. Talking about something I’ve got for school',
        'Урок 6. Plurals',
        'Тест 1. Result from 1–6 classes',
        'Урок 7. Talking about my things (this/that/these/those)',
        'Урок 8. Talking about the time',
        'Урок 9. Talking about my daily routines',
        'Урок 10. Talking about my free time activities',
        'Урок 11. Learning the things in the house',
        'Урок 12. Hobbies',
        'Тест 2. Result from 7–12 classes',
        'Урок 13. Food and Drinks',
        'Урок 14. Imperatives & Recipes',
        'Урок 15. Let’s go shopping!',
        'Урок 16. What can you do?',
        'Урок 17. Places in town',
        'Урок 18. Asking for and giving directions',
        'Тест 3. Result from 13–18 classes',
        'Урок 19. Weather + Days, Months, Seasons',
        'Урок 20. Ordinal numbers and Dates',
        'Урок 21. Adjectives of state and Past Simple to be',
        'Урок 22. Life events in the past: Past Simple (affirmative)',
        'Урок 23. Cultural events and Past Simple (?/-)',
        'Урок 24. Internet and TV; Can/could',
        'Тест 4. Result from 19–24 classes',
        'Урок 25. Let’s describe it!',
        'Урок 26. Talking about my school: What I’m doing now',
        'Урок 27. Clothes and Shopping',
        'Урок 28. Talking about my health',
        'Урок 29. Apologies and greetings',
        'Урок 30. Dreams and Ambitions',
        'Тест 5. Result from 25–30 classes'
      ]
    },
    {
      id: 'level3',
      title: 'Level 3',
      subtitle: 'Уверенный разговорный: работа, школа, соцсети, путешествия, аргументация',
      badge: 'A2 → B1',
      defaultDoneCount: 0,
      lessons: [
        'Урок 1: My Dream Job',
        'Урок 2: Jobs People Do',
        'Урок 3: Complaints at Work and Workplace Etiquette',
        'Урок 4: First Job & Pocket Money',
        'Урок 5: School Stress and Motivation',
        'Урок 6: School life and free time',
        'Урок 7: School Friends, Drama, and Making Up',
        'Урок 8: Messaging and Social Media',
        'Тест 1. Result from 1–8 classes',
        'Урок 9: Friendship & Relationships',
        'Урок 10: Giving Advice and Helping Friends',
        'Урок 11: Expressing Opinions, Disagreeing, and Compromises',
        'Урок 12: Online Safety',
        'Урок 13: Saving up for Something',
        'Урок 14: Shopping Online and Offline',
        'Урок 15: My Room and Chores',
        'Урок 16: Identity & being yourself',
        'Тест 2. Result from 9–16 classes',
        'Урок 17: Household Chores',
        'Урок 18: Planning a Trip with Friends',
        'Урок 19: Staying at a Hotel or a Camp',
        'Урок 20: Abroad: Asking and Complaining',
        'Урок 21: Different Cultures and Communication Norms',
        'Урок 22: Cultural Traditions & Customs',
        'Урок 23: Parts of the Body',
        'Урок 24: Feeling Unwell',
        'Тест 3. Result from 17–24 classes',
        'Урок 25: How to Stay Healthy',
        'Урок 26: Healthy Habits',
        'Урок 27: My Digital Life',
        'Урок 28: Daily and Weekend Plans',
        'Урок 29: Shopping, Food, and Household Tasks',
        'Урок 30: Hobbies, Series, and Music',
        'Урок 31: Weather and Mood',
        'Урок 32: Expectations vs Reality',
        'Тест 4. Result from 25–32 classes',
        'Урок 33: Dreams and Goals',
        'Урок 34: Success and Failures',
        'Урок 35: Choices and Consequences',
        'Урок 36: Honesty, Respect, and Personal Values',
        'Урок 37: What Makes People Happy?',
        'Урок 38: The World Around Us: Nature, Places, and Animals',
        'Тест 5. Result from 33–38 classes'
      ]
    },
    {
      id: 'b1',
      title: 'B1 Level',
      subtitle: 'Прямой трамплин к IELTS 6.0–7.0 и AITU AET: дебаты, наука, фразовые глаголы',
      badge: 'B1 → B2',
      defaultDoneCount: 0,
      lessons: [
        'Welcome to Your B1 English Journey!',
        'Lesson 1. My Daily Drama',
        'Lesson 2. Home Sweet Home',
        'Lesson 3. Foodie Frenzy',
        'Lesson 4. Shop Till You Drop',
        'Lesson 5. Fashion Police',
        'Lesson 6. Duty Calls!',
        'Lesson 7. Celebrate Good Times',
        'Test 1 (1–8 classes)',
        'Lesson 8. Family Matters',
        'Lesson 9. Friends or Frenemies?',
        'Lesson 10. Feeling Blue & Beyond',
        'Lesson 11. Me, Myself & My Personality',
        'Lesson 12. What Would You Do?',
        'Lesson 13. Culture Shock',
        'Lesson 14. School of Life',
        'Test 2 (9–16 classes)',
        'Lesson 15. From School to Dream Life',
        'Lesson 16. Screen Time!',
        'Lesson 17. Fake It Till You Fact-Check It',
        'Lesson 18. Superheroes and Real-Life Heroes',
        'Lesson 19. Rules, Rights & Responsibilities',
        'Lesson 20. Around the World in 80 Languages',
        'Lesson 21. Geogenius',
        'Test 3 (17–24 classes)',
        'Lesson 22. Climate Crisis',
        'Lesson 23. Global What-Ifs',
        'Lesson 24. City vs Country',
        'Lesson 25. Factories & Fields',
        'Lesson 26. Future Science Now!',
        'Lesson 27. History Hunters',
        'Lesson 28. Faith Files',
        'Test 4 (25–32 classes)',
        'Lesson 29. Wanderlust',
        'Lesson 30. Phrasal Frenzy',
        'Lesson 31. Say What?',
        'Lesson 32. Twins & Opposites',
        'Lesson 33. Word Lab',
        'Lesson 34. Stick Together!',
        'Lesson 35. Talk the Talk',
        'Lesson 36. Mind Your Accent',
        'Lesson 37. Dots & Dashes',
        'Lesson 38. Link It Up!',
        'Lesson 39. Smart Talk',
        'Test 5 (33–39 classes)'
      ]
    }
  ];

  // =========================================================================
  // 2. READING LIBRARY (23 WORKING GOOGLE DRIVE PDF BOOKS + READING SITES)
  // =========================================================================
  const BOOKS = [
    // Dual translation
    { id: 'bk_d1', title: 'Robinson Crusoe (Двойной перевод)', author: 'Daniel Defoe', level: 'dual', levelLabel: 'Двойной перевод', desc: 'Классика с параллельным русским переводом — идеально для лёгкого входа в чтение.', url: 'https://drive.google.com/file/d/1iOdd5SPhFWUC9FoP7vemxgDsQe736AS5/preview' },
    { id: 'bk_d2', title: 'The Miracle Morning (Двойной перевод)', author: 'Hal Elrod', level: 'dual', levelLabel: 'Двойной перевод', desc: 'Магия утра на английском с переводом — полезная лексика про привычки и продуктивность.', url: 'https://drive.google.com/file/d/1hK45iw4UIF2AD3wgo8J7saSIgZ64uRv8/preview' },
    { id: 'bk_d3', title: 'The Little Prince (Двойной перевод)', author: 'Antoine de Saint-Exupéry', level: 'dual', levelLabel: 'Двойной перевод', desc: 'Короткие главы, живой язык и мгновенная опора на перевод.', url: 'https://drive.google.com/file/d/1mn9YuqPvnVXQRHgxtBWixymNPoalblbR/preview' },
    { id: 'bk_d4', title: 'Hygge (Двойной перевод)', author: 'Meik Wiking', level: 'dual', levelLabel: 'Двойной перевод', desc: 'Современный несложный нон-фикшн о комфорте и стиле жизни.', url: 'https://drive.google.com/file/d/1nPEcprsZuFZ_X_QFXAQeYsaemZ5IGswb/preview' },

    // A1
    { id: 'bk_a1_1', title: 'Alice in Wonderland', author: 'Lewis Carroll (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Адаптированная версия для уровня A1 с простой грамматикой.', url: 'https://drive.google.com/file/d/1c0IdLf5iJgPn3HLSgRb8g9YlfIIMY67H/preview' },
    { id: 'bk_a1_2', title: 'Billy Budd', author: 'Herman Melville (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Морская история, адаптированная для начинающих.', url: 'https://drive.google.com/file/d/1RLlNfDLqFt-uXWSirTOgq_KqzotqsZsb/preview' },
    { id: 'bk_a1_3', title: 'The Jungle Book', author: 'Rudyard Kipling (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Приключения Маугли с базовым словарём.', url: 'https://drive.google.com/file/d/1ytjc2u9x2hazQ8uKTVpFuwHNtnNk8UDf/preview' },
    { id: 'bk_a1_4', title: 'Robinson Crusoe (A1)', author: 'Daniel Defoe (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Упрощённое чтение без перевода — тренировка догадки по контексту.', url: 'https://drive.google.com/file/d/1WRjqRSP08eVzLrCHnZ1_sKsfZGwSpDIo/preview' },
    { id: 'bk_a1_5', title: 'The Second Jungle Book', author: 'Rudyard Kipling (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Продолжение «Книги джунглей» для закрепления A1.', url: 'https://drive.google.com/file/d/1RGUmdy8s62SAFaz0yhGAWsbg4YcjyDpt/preview' },
    { id: 'bk_a1_6', title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Сказка о стране Оз, короткие понятные предложения.', url: 'https://drive.google.com/file/d/1RCpPh7JZGRQPnBrWX-nxdJ428UXMjoT-/preview' },
    { id: 'bk_a1_7', title: 'The Woman in Black', author: 'Susan Hill (A1)', level: 'A1', levelLabel: 'A1 Beginner', desc: 'Атмосферный детектив-триллер в простой адаптации A1.', url: 'https://drive.google.com/file/d/1Nu-ilAjqS8aoWdI9FDiPkizqQwiVEV-B/preview' },

    // A2
    { id: 'bk_a2_1', title: 'Hamlet', author: 'William Shakespeare (A2)', level: 'A2', levelLabel: 'A2 Elementary', desc: 'Знаменитый сюжет Шекспира, адаптированный под твой текущий уровень A2.', url: 'https://drive.google.com/file/d/1o3hjUi8N-EGaE5uJXVAVLLGtRze8UGx4/preview' },
    { id: 'bk_a2_2', title: 'The Young King', author: 'Oscar Wilde (A2)', level: 'A2', levelLabel: 'A2 Elementary', desc: 'Красивая притча Оскара Уайльда на уровне A2.', url: 'https://drive.google.com/file/d/1uthk_Cs41jx2TAYfbXhYl8akk1_xe6mI/preview' },
    { id: 'bk_a2_3', title: 'Sense and Sensibility', author: 'Jane Austen (A2)', level: 'A2', levelLabel: 'A2 Elementary', desc: 'Британская классика с отличной диалоговой лексикой.', url: 'https://drive.google.com/file/d/1xQDpG8P1LeM6HlkZ4r7lAKg9NcKCJKmP/preview' },
    { id: 'bk_a2_4', title: 'Skyjack!', author: 'Tim Vicary (A2)', level: 'A2', levelLabel: 'A2 Elementary', desc: 'Динамичный триллер в аэропорту — читается на одном дыхании.', url: 'https://drive.google.com/file/d/1kw3e56ymqIjZUvevTUscYZzDKAGtMZiU/preview' },

    // B1 (working links only)
    { id: 'bk_b1_1', title: 'Gladiator', author: 'Dewey Gram (B1)', level: 'B1', levelLabel: 'B1 Intermediate', desc: 'Исторический экшн для перехода к уверенному B1.', url: 'https://drive.google.com/file/d/1TUzkRA3nzEt6wz8A_QrD2-wJPuwgS1IR/preview' },
    { id: 'bk_b1_2', title: 'The Time Machine', author: 'H. G. Wells (B1)', level: 'B1', levelLabel: 'B1 Intermediate', desc: 'Научная фантастика — отличная подготовка к академическим текстам IELTS.', url: 'https://drive.google.com/file/d/1xNztuENWW5JlM4en2JmNmpYBkrpuLSZw/preview' },
    { id: 'bk_b1_3', title: 'The Curious Case of Benjamin Button', author: 'F. Scott Fitzgerald (B1)', level: 'B1', levelLabel: 'B1 Intermediate', desc: 'Необычная повесть с богатой описательной лексикой.', url: 'https://drive.google.com/file/d/1IqLI5v_r8IG0zNs5ltc01PAaqWh1tns6/preview' },

    // B2-C1
    { id: 'bk_b2_1', title: 'Wuthering Heights', author: 'Emily Brontë (B2–C1)', level: 'B2-C1', levelLabel: 'B2–C1 Advanced', desc: 'Грозовой перевал — продвинутая классика для высокого Band.', url: 'https://drive.google.com/file/d/1_WmAaDiZ0QSsmma8hH9iynOciK6Bbo_E/preview' },
    { id: 'bk_b2_2', title: 'The War of the Worlds', author: 'H. G. Wells (B2–C1)', level: 'B2-C1', levelLabel: 'B2–C1 Advanced', desc: 'Война миров — плотный академический и художественный стиль.', url: 'https://drive.google.com/file/d/1J7-ULJEKqInrkp_a-jqUrAS7CMOLQQxa/preview' },
    { id: 'bk_b2_3', title: 'The Invisible Man', author: 'H. G. Wells (B2–C1)', level: 'B2-C1', levelLabel: 'B2–C1 Advanced', desc: 'Человек-невидимка — научно-детективная классика.', url: 'https://drive.google.com/file/d/1nd4mwKChGJFSSRZJ0fo59fXy5J-YHnwj/preview' },
    { id: 'bk_b2_4', title: 'More Tales from Shakespeare', author: 'Charles & Mary Lamb (B2–C1)', level: 'B2-C1', levelLabel: 'B2–C1 Advanced', desc: 'Пересказы пьес Шекспира чистым литературным английским.', url: 'https://drive.google.com/file/d/1jiWK9Wlo6OPZ1CQ4cgWUWHi55qqyj2N0/preview' },
    { id: 'bk_b2_5', title: 'Jude the Obscure', author: 'Thomas Hardy (B2–C1)', level: 'B2-C1', levelLabel: 'B2–C1 Advanced', desc: 'Сложная проза уровня C1 для прокачки словаря.', url: 'https://drive.google.com/file/d/16ZARCluQFdiGyF_sNjhs4Bs7zzVC3h5c/preview' }
  ];

  const EXTRA_READING_SITES = [
    { name: 'AnyLang — книги с параллельным переводом', url: 'https://anylang.net/ru/books/en', tag: 'Параллельное чтение' },
    { name: 'Liteka — библиотека с переводом по клику', url: 'https://liteka.ru/english/library', tag: 'Параллельное чтение' },
    { name: '2Books — книги по уровням', url: 'https://2books.su/', tag: 'Книги' },
    { name: 'Madbook — адаптированные книги', url: 'https://madbook.org/books', tag: 'Книги' },
    { name: 'EnglishInn — короткие тексты', url: 'https://englishinn.ru/texts-in-english/', tag: 'Статьи' },
    { name: 'RealLanguage — тексты среднего уровня', url: 'https://reallanguage.club/anglijskie-teksty-dlya-srednego-urovnya/', tag: 'Статьи B1' },
    { name: 'Reverso Context — перевод фраз в контексте', url: 'https://context.reverso.net/', tag: 'Словарь' },
    { name: 'Thesaurus — синонимы для IELTS', url: 'https://www.thesaurus.com/', tag: 'Синонимы' },
    { name: 'Englex — 11 правил сильного эссе', url: 'https://englex.ru/how-to-write-an-effective-essay-11-rules/', tag: 'Writing' }
  ];

  // =========================================================================
  // 3. PODCASTS WITH TRANSCRIPTS + 40 EN-RU PHRASES (LISTENING PRACTICE)
  // =========================================================================
  const PODCASTS = [
    {
      id: 'pod_1',
      num: 1,
      title: 'How Long It Takes To Change Your Life?',
      topicRu: 'Привычки, миф о 21 дне и сила маленьких шагов',
      youtubeId: 'g85WsxE1gAU',
      youtubeUrl: 'https://www.youtube.com/watch?v=g85WsxE1gAU',
      transcripts: [
        { label: '📄 Транскрипт PDF (часть 1)', url: 'https://drive.google.com/file/d/1R5hzvzWO728wPtAxT7jos0WpPMG5R1xV/preview' },
        { label: '📄 Транскрипт PDF (часть 2)', url: 'https://drive.google.com/file/d/1OSdh5Y7ykltujt-ah_rtUE8KSZKGfTE5/preview' }
      ],
      question: 'What conclusions did you draw from the podcast? Write 3–5 sentences in English!',
      phrases: [
        ['Change doesn’t come easy', 'Изменения даются нелегко.'],
        ['Incorporate habits to become the best version of yourself', 'Внедряйте привычки, чтобы стать лучшей версией себя.'],
        ['Eliminate habits that hinder your path', 'Убирайте привычки, которые мешают.'],
        ['How long does it take to form a habit', 'Сколько времени нужно, чтобы сформировать привычку?'],
        ['The 21-day rule is a myth', 'Правило 21 дня — это миф.'],
        ['Change takes time but starting is key', 'Изменения требуют времени, главное — начать.'],
        ['Commit to the process not perfection', 'Важно соблюдать процесс, а не стремиться к идеалу.'],
        ['Tiny improvements lead to big results', 'Маленькие улучшения ведут к большим результатам.'],
        ['Mistakes don’t ruin progress', 'Ошибки не уничтожают прогресс.'],
        ['Get up today and start working on it', 'Вставай и начинай работать над этим сегодня.']
      ]
    },
    {
      id: 'pod_2',
      num: 2,
      title: "Why money can't buy happiness?",
      topicRu: 'Деньги, ожидания и умение жить по средствам',
      youtubeId: 'U51myW8o1YA',
      youtubeUrl: 'https://www.youtube.com/watch?v=U51myW8o1YA',
      transcripts: [
        { label: '📄 Транскрипт PDF (часть 1)', url: 'https://drive.google.com/file/d/1Lza3qKwsAK1oAL1Iz9J-rnb-OucqgnCR/preview' },
        { label: '📄 Транскрипт PDF (часть 2)', url: 'https://drive.google.com/file/d/1f27rKHc2eqjqeWaOsLkTU7cNmPp-wQvR/preview' }
      ],
      question: 'Do you agree that money cannot buy happiness? Explain your opinion in 3–5 sentences!',
      phrases: [
        ['Money won’t buy happiness.', 'Деньги не принесут счастья.'],
        ['Our satisfaction depends on expectations.', 'Наше удовлетворение зависит от ожиданий.'],
        ['This is what I need.', 'Это то, что мне нужно.'],
        ['That’s what I want.', 'Вот чего я хочу.'],
        ['There’s no end to it.', 'Этому нет конца.'],
        ['You need an even better one.', 'Тебе нужен ещё лучший вариант.'],
        ['Live within your means.', 'Живи по средствам.'],
        ['Save enough that you can weather the storms.', 'Копи достаточно, чтобы пережить трудные времена.'],
        ['Stay within your means, and you’ll be happier.', 'Живи по средствам, и ты будешь счастливее.'],
        ['You should look for the opportunity to not worry about money.', 'Тебе стоит стремиться к тому, чтобы не беспокоиться о деньгах.']
      ]
    },
    {
      id: 'pod_3',
      num: 3,
      title: 'A simple way to break a bad habit',
      topicRu: 'Осознанность вместо силы воли: триггер → действие → награда',
      youtubeId: '-moW9jvvMr4',
      youtubeUrl: 'https://www.youtube.com/watch?v=-moW9jvvMr4',
      transcripts: [
        { label: '📄 Транскрипт PDF (часть 1)', url: 'https://drive.google.com/file/d/1xSN_jEcbkLDjQgiF-MxAQslZVaDMNHnF/preview' },
        { label: '📄 Транскрипт PDF (часть 2)', url: 'https://drive.google.com/file/d/10Y-WC9ntbLDb1Ls5f5IhJBWypB6RsIy0/preview' }
      ],
      question: 'How does curiosity help break bad habits? Write your takeaway in English!',
      phrases: [
        ['Trigger, behavior, reward. Simple, right?', 'Триггер, поведение, вознаграждение. Просто, правда?'],
        ['We become this inner scientist, eagerly awaiting the next data point.', 'Мы становимся внутренними учёными, с нетерпением ожидающими новых данных.'],
        ['When we get curious, we step out of old habit patterns.', 'Когда мы проявляем любопытство, мы вырываемся из старых привычек.'],
        ['Seeing what we get from our habits helps us break them.', 'Осознание последствий наших привычек помогает нам от них избавиться.'],
        ['You don’t have to force yourself to change—just observe.', 'Не нужно заставлять себя меняться — просто наблюдайте.'],
        ['Curiosity is naturally rewarding.', 'Любопытство само по себе является наградой.'],
        ['When we let go, we free ourselves from unhealthy patterns.', 'Когда мы отпускаем, мы освобождаемся от нездоровых привычек.'],
        ['Mindfulness isn’t magic, but it works.', 'Осознанность — это не волшебство, но оно работает.'],
        ['If you know something is bad, but still do it, you need awareness, not willpower.', 'Если вы знаете, что что-то вредно, но продолжаете это делать, вам нужна осознанность, а не сила воли.'],
        ['Get curious, feel the joy of letting go, and repeat.', 'Проявите любопытство, почувствуйте радость освобождения и повторите.']
      ]
    },
    {
      id: 'pod_4',
      num: 4,
      title: 'Sleep Is Your Superpower',
      topicRu: 'Наука о сне: почему режим важнее, чем «отоспаться в выходные»',
      youtubeId: '5MuIMqhT8DM',
      youtubeUrl: 'https://www.youtube.com/watch?v=5MuIMqhT8DM',
      transcripts: [
        { label: '📄 Транскрипт PDF (часть 1)', url: 'https://drive.google.com/file/d/1rgI_mO7CWSh0hACRGVqcbZ97_sWc9MFE/preview' },
        { label: '📄 Транскрипт PDF (часть 2)', url: 'https://drive.google.com/file/d/1Vrdegi41bcKIZNRjj8REY-tRP4wP73TL/preview' }
      ],
      question: 'Which sleep habit from the talk is most useful for students? Write your thoughts!',
      phrases: [
        ['The shorter your sleep, the shorter your life.', 'Чем короче ваш сон, тем короче ваша жизнь.'],
        ['Sleep is a non-negotiable biological necessity.', 'Сон — это не предмет для споров, а биологическая необходимость.'],
        ['Sleep is your life-support system.', 'Сон — это ваша система жизнеобеспечения.'],
        ['Go to bed at the same time, wake up at the same time.', 'Ложитесь спать и просыпайтесь в одно и то же время.'],
        ['Regularity is king.', 'Регулярность — это главное.'],
        ['Keep it cool—your body needs a lower temperature to sleep well.', 'Держите прохладу — вашему телу нужна пониженная температура для хорошего сна.'],
        ['Sleep loss will leak down into every nook and cranny of your physiology.', 'Недостаток сна проникнет в каждую клеточку вашего организма.'],
        ['You can’t catch up on sleep—it’s not like a bank.', 'Нельзя наверстать упущенный сон — это не банковский счёт.'],
        ['A lack of sleep erodes the very fabric of biological life itself.', 'Нехватка сна разрушает саму основу биологической жизни.'],
        ['Sleep is Mother Nature’s best effort yet at immortality.', 'Сон — лучшая попытка матушки-природы создать бессмертие.']
      ]
    }
  ];

  const EXTRA_PODCASTS = [
    { name: 'British Council Elementary Podcasts', level: 'A2–B1', url: 'https://learnenglish.britishcouncil.org/en/elementary-podcasts', desc: 'Короткие диалоги из реальной жизни + скрипты и задания.' },
    { name: 'Voice of America Learning English', level: 'A2–B2', url: 'https://learningenglish.voanews.com/z/4729.html', desc: 'Новости и рассказы в замедленном чётком американском темпе.' },
    { name: 'Polyglossa / Listening Time (YouTube)', level: 'A2–B1', url: 'https://www.youtube.com/c/Polyglossa', desc: 'Естественная разговорная речь без учебниковой скованности.' },
    { name: 'TEDx Talks (YouTube)', level: 'B1–C1', url: 'https://www.youtube.com/user/tedxtalks', desc: 'Идеально для подготовки к IELTS Listening Section 4 и идеям для эссе.' }
  ];

  // =========================================================================
  // 4. REAL MP3 AUDIO EXERCISES FROM RELITALK FINAL TEST
  // =========================================================================
  const COURSE_AUDIO_TRACKS = [
    {
      id: 'aud_1',
      title: '1. Daily Routine & Meals',
      duration: '01:36',
      level: 'A2',
      mp3: 'https://media.docstorio.com/files/LessonExerciseAudios/a6f3bad7-2dce-419b-af49-00942b7d32a6.mp3',
      desc: 'Прослушай живую речь о повседневных делах дома и еде (завтрак / ужин). Отмечай фразы, которые услышал.',
      keyWords: ['wake up', 'put the kettle on', 'make a pot of coffee', 'cook breakfast', 'lay the table', 'do the laundry', 'load the dishwasher', 'order food delivery']
    },
    {
      id: 'aud_2',
      title: '2. Apartment Phone Call (Pete & Owner)',
      duration: '01:23',
      level: 'A2–B1',
      mp3: 'https://media.docstorio.com/files/LessonExerciseAudios/ceb3e6b1-1ff4-4c1e-a084-3876204a3be2.mp3',
      desc: 'Классический формат IELTS Section 1! Питт звонит владельцу квартиры на 158 East 126th Street и уточняет условия аренды.',
      keyWords: ['apartment', 'rent per month', 'utilities included', 'pets allowed', 'deposit', 'available date', 'subway station']
    },
    {
      id: 'aud_3',
      title: '3. Opening a Bank Account (Maria Garcia)',
      duration: '01:43',
      level: 'B1',
      mp3: 'https://media.docstorio.com/files/LessonExerciseAudios/c7322aba-0939-4a48-b682-9145b3c4cf49.mp3',
      desc: 'Диалог в банке: Мария Гарсия открывает счёт. Тренируй восприятие цифр, документов и условий обслуживания.',
      keyWords: ['checking account', 'savings account', 'ID / passport', 'minimum balance', 'debit card', 'online banking']
    },
    {
      id: 'aud_4',
      title: '4. At the Florist (Leo & Flower Meanings)',
      duration: '02:21',
      level: 'B1',
      mp3: 'https://media.docstorio.com/files/LessonExerciseAudios/ead0e9f6-f17e-447c-a4b3-c9fe6ae46fb0.mp3',
      desc: 'Лео выбирает букет в цветочном магазине и узнаёт, что означает каждый цвет (red, pink, yellow, purple, white, orange, blue).',
      keyWords: ['red — love and romance', 'pink — soft and gentle love', 'yellow — happiness, joy and friendship', 'purple — mystery', 'white — innocence', 'orange — enthusiasm and passion', 'blue — respect and admiration']
    }
  ];

  // =========================================================================
  // 5. 3 AUTHENTIC RELITALK READING ARTICLES WITH INTERACTIVE CHECKS
  // =========================================================================
  const COURSE_ARTICLES = [
    {
      id: 'art_finland',
      title: 'Why People in Finland Are So Happy',
      level: 'A2–B1 • IELTS Format',
      topicRu: 'Matching Headings + 7 True/False (как в IELTS Reading!)',
      paragraphs: [
        {
          label: 'Intro',
          text: 'As a Finnish philosopher and psychologist, I often get asked why people in Finland are so happy with their lives. Here are three things we never do to have a good life:'
        },
        {
          label: '1',
          text: 'There’s a famous line by a Finnish poet: “Kell’ onni on, se onnen kätkeköön.” Translated, it means: Don’t compare or brag about your happiness. Finns really take this to heart, especially when it comes to material things. I once ran into one of the richest men in Finland. He was pushing his baby in a stroller toward the tram station. He could have bought himself an expensive car or hired a driver, but he chose a tram. That’s what success looks like in Finland: just like everyone else.'
        },
        {
          label: '2',
          text: 'According to a 2021 study, 87% of Finns feel that nature is important to them because it provides them with peace of mind, energy, and relaxation. In Finland, employees have four weeks of summer holiday. Many of us use that time to go to the countryside and immerse ourselves in nature. The fewer amenities, even to the point of no electricity or running water in the house, the better. A lot of Finnish cities are built with lots of space, which means that many people have access to nature at their doorsteps. I live next to Helsinki Central Park, where I go on regular walks.'
        },
        {
          label: '3',
          text: 'Finnish people usually trust each other and value honesty. If you forget your laptop in a library or lose your phone on the train, you can be quite confident you’ll get it back. A “lost wallet” experiment in 2022 tested the honesty of people by dropping 192 wallets in 16 cities around the world. In Helsinki, 11 out of 12 wallets were returned to the owner.'
        }
      ],
      questions: [
        { id: 'f1', type: 'mcq', prompt: 'Подберите заголовок к абзацу 1:', options: ['We don’t compare ourselves to our neighbors', 'We don’t forget about the benefits of nature', 'We don’t break the circle of trust'], answer: 'We don’t compare ourselves to our neighbors', explain: 'Абзац 1 говорит: «Don’t compare or brag about your happiness».' },
        { id: 'f2', type: 'mcq', prompt: 'Подберите заголовок к абзацу 2:', options: ['We don’t compare ourselves to our neighbors', 'We don’t forget about the benefits of nature', 'We don’t break the circle of trust'], answer: 'We don’t forget about the benefits of nature', explain: '87% финнов считают природу важной для покоя и энергии.' },
        { id: 'f3', type: 'mcq', prompt: 'Подберите заголовок к абзацу 3:', options: ['We don’t compare ourselves to our neighbors', 'We don’t forget about the benefits of nature', 'We don’t break the circle of trust'], answer: 'We don’t break the circle of trust', explain: 'Абзац 3 посвящён доверию и эксперименту с потерянным кошельком.' },
        { id: 'f4', type: 'tf', prompt: 'Finns often compare themselves to their neighbors.', answer: 'FALSE', explain: 'Наоборот — «Don’t compare or brag about your happiness».' },
        { id: 'f5', type: 'tf', prompt: 'The richest man in Finland hired a driver to take him to the tram station.', answer: 'FALSE', explain: 'Он мог нанять водителя, но сам катил коляску к трамваю.' },
        { id: 'f6', type: 'tf', prompt: 'Nature is not important to Finns.', answer: 'FALSE', explain: '87% финнов считают природу очень важной.' },
        { id: 'f7', type: 'tf', prompt: 'Finnish employees have four weeks of summer holiday.', answer: 'TRUE', explain: 'Прямо указано в абзаце 2: «employees have four weeks of summer holiday».' },
        { id: 'f8', type: 'tf', prompt: 'Finnish cities are built with lots of space, giving access to nature.', answer: 'TRUE', explain: 'Абзац 2: «built with lots of space... access to nature at their doorsteps».' },
        { id: 'f9', type: 'tf', prompt: 'Finnish people usually don’t trust each other.', answer: 'FALSE', explain: 'Абзац 3: «Finnish people usually trust each other and value honesty».' },
        { id: 'f10', type: 'tf', prompt: 'In the 2022 lost wallet experiment, ALL wallets were returned in Helsinki.', answer: 'FALSE', explain: 'Внимание на слово ALL! Вернули 11 из 12, а не все 12.' }
      ]
    },
    {
      id: 'art_birth',
      title: 'How Being An Oldest, Middle Or Youngest Child Shapes Your Personality',
      level: 'B1 • Psychology',
      topicRu: 'Чтение статьи + распределение черт характера (Oldest / Middle / Youngest)',
      paragraphs: [
        {
          label: 'A',
          text: 'Only children have a reputation for being perfectionists and high-achievers, always wanting attention and approval from their parents and from others. But children with siblings, too, have unique personality types based on their birth order. While a number of factors play a role in a child’s development — including genetics, environment and parenting — birth order can also influence their traits and behaviors.'
        },
        {
          label: 'Oldest',
          text: 'Firstborn children tend to be very competitive, often being absolutely brilliant at studies and doing great in leadership positions, according to Dr. Kevin Leman. "Firstborns are the first of everything ... and they tend to be responsible, reliable and competitive." A 2012 paper reviewing more than 500 studies showed that the firstborn child is the most likely to hold leadership roles and strive for achievement. They are also more likely to follow rules and please their parents by doing well in school or work.'
        },
        {
          label: 'Middle',
          text: 'The oldest child gets Mom and Dad’s full attention, while the baby of the family can often get away with doing whatever they want. The middle child tends to be the family peace-keeper, Leman noted, and is often agreeable, loyal and far from selfish. A 2010 review found that it is common for middle children to be sociable, faithful in relationships, and great negotiators and compromisers.'
        },
        {
          label: 'Youngest',
          text: 'Studies have shown that the baby of the family tends to be more creative, rebellious and cheerful. Parenting often changes from the oldest to the youngest child: parents become less strict and more tolerant once they have raised a child before. "Youngest children are social, outgoing, and know how to get around people," Leman said.'
        }
      ],
      questions: [
        { id: 'b1', type: 'mcq', prompt: 'К кому по тексту относится черта: competitive & responsible?', options: ['Oldest', 'Middle', 'Youngest'], answer: 'Oldest', explain: 'Firstborns tend to be responsible, reliable and competitive.' },
        { id: 'b2', type: 'mcq', prompt: 'К кому относится: family peace-keeper, agreeable & selfless?', options: ['Oldest', 'Middle', 'Youngest'], answer: 'Middle', explain: 'Middle child is the peace-keeper, agreeable, loyal and far from selfish.' },
        { id: 'b3', type: 'mcq', prompt: 'К кому относится: creative, rebellious & cheerful?', options: ['Oldest', 'Middle', 'Youngest'], answer: 'Youngest', explain: 'The baby of the family tends to be more creative, rebellious and cheerful.' },
        { id: 'b4', type: 'mcq', prompt: 'К кому относится: sociable & great negotiator?', options: ['Oldest', 'Middle', 'Youngest'], answer: 'Middle', explain: 'Middle children are sociable and great negotiators and compromisers.' },
        { id: 'b5', type: 'mcq', prompt: 'К кому относится: reliable & likely to hold leadership roles?', options: ['Oldest', 'Middle', 'Youngest'], answer: 'Oldest', explain: 'The 2012 University of Georgia study linked firstborns with leadership and reliability.' }
      ]
    },
    {
      id: 'art_ai',
      title: 'AI Will End Traditional Classrooms (Prof. Stuart Russell)',
      level: 'B1–B2 • IT & Education',
      topicRu: 'Академическая статья про ИИ в образовании — суперполезно для IELTS и AITU!',
      paragraphs: [
        {
          label: 'A',
          text: 'Recent advances in AI are likely to end the traditional school classroom. ChatGPT-style tutors have the potential to hugely change education and widen global access by providing personalized teaching with a smartphone. It is evident that one-to-one teaching could be two to three times more effective than traditional classroom lessons. But we cannot provide human tutors for every child in the world because there are not enough adults to go around.'
        },
        {
          label: 'B',
          text: 'However, using AI in the education field will definitely carry risks. OpenAI is already exploring educational apps with Khan Academy to start a virtual tutor. This may prompt reasonable fears among teachers of fewer teachers being employed — possibly even none. Human involvement will still be essential, potentially controlling complex collective activities and delivering moral education so the social aspects of childhood are preserved.'
        },
        {
          label: 'C',
          text: 'The technology will also need to be carefully risk-assessed. There is a small chance an AI system could give dangerous instructions to a child. A more pressing worry is the potential hijacking of educational software by authoritarian regimes to manipulate young minds.'
        },
        {
          label: 'D',
          text: 'I signed an open letter in March 2023 calling for a pause in an out-of-control race to develop powerful AI systems. Governments are finally paying attention. Beyond direct risks, the technology could have unpredictable consequences for everything from climate change to international relations, creating massive environmental or geopolitical risks if left unchecked.'
        }
      ],
      questions: [
        { id: 'a1', type: 'tf', prompt: 'One-to-one teaching can be 2–3 times more effective than traditional classroom lessons.', answer: 'TRUE', explain: 'Прямо указано в абзаце A.' },
        { id: 'a2', type: 'tf', prompt: 'The author believes human involvement in schools will become completely unnecessary.', answer: 'FALSE', explain: 'Абзац B: «Human involvement will still be essential» (социализация и моральное воспитание).' },
        { id: 'a3', type: 'mcq', prompt: 'Which risk is NOT mentioned in the article?', options: ['Replacement of traditional teachers', 'Misuse of AI by governments', 'Lack of Wi-Fi speed in rural schools', 'Environmental crisis'], answer: 'Lack of Wi-Fi speed in rural schools', explain: 'В статье упоминаются учителя, опасный контент, правительства и экология, но не скорость Wi-Fi.' },
        { id: 'a4', type: 'mcq', prompt: 'Why did Prof. Stuart Russell sign the March 2023 open letter?', options: ['To ban smartphones in schools', 'To call for a pause in the uncontrolled race to build powerful AI', 'To replace Khan Academy with textbooks', 'To reduce teacher salaries'], answer: 'To call for a pause in the uncontrolled race to build powerful AI', explain: 'Абзац D: «calling for a pause in an out-of-control race to develop powerful AI systems».' }
      ]
    }
  ];

  // =========================================================================
  // 6. SERIES, CARTOONS & SPEAKING SERVICES BY LEVEL (A1–C2)
  // =========================================================================
  const SERIES_MEDIA = [
    // A1-A2
    { level: 'A1-A2', kind: 'Сериал', title: 'Modern Family', desc: 'Будни трёх семей, дети говорят медленно с простым словарём — легко смеяться и учить базу.', url: 'https://modern-family-lostfilm.net/238-subtitles/1-season' },
    { level: 'A1-A2', kind: 'Сериал', title: 'Friends', desc: 'Культовый ситком с живым разговорным языком и понятными бытовыми ситуациями.', url: 'https://druzya-hdrezka.org/238-subtitles/5-season' },
    { level: 'A1-A2', kind: 'Мультсериал', title: 'Gravity Falls', desc: 'Тайны и приключения брата и сестры — захватывает даже взрослых, отличный английский.', url: 'https://youtu.be/o2E2wLm_LlY' },
    { level: 'A1-A2', kind: 'Мультсериал', title: 'Rick and Morty', desc: 'Научно-фантастические приключения с яркой разговорной лексикой.', url: 'https://youtu.be/ZNNd5A1QygU' },
    { level: 'A1-A2', kind: 'Мультсериал', title: 'Peppa Pig (Official)', desc: 'Идеально для тренировки идеального британского произношения с нуля.', url: 'https://www.youtube.com/@LearnWithPeppaPigOfficial' },
    { level: 'A1-A2', kind: 'Мультфильм', title: 'Lady and the Tramp', desc: 'Простые реплики, чёткая и медленная речь — идеально на старте.', url: 'https://youtu.be/FzeBcVmuzgg' },
    // B1-B2
    { level: 'B1-B2', kind: 'Сериал', title: 'The Good Place', desc: 'Остроумная комедия про «Хорошее место» — отличный современный американский английский.', url: 'https://youtu.be/3qNM-kKOhCo' },
    { level: 'B1-B2', kind: 'Сериал', title: 'How I Met Your Mother', desc: 'Юмор, работа, дружба и много полезных фразовых глаголов.', url: 'https://ejoy-english.com/go/embed/tv_2_1_1' },
    { level: 'B1-B2', kind: 'Сериал', title: 'Atypical', desc: 'Современный сериал о подростках, школе, семье и взрослении — чёткие диалоги.', url: 'https://atypical-hdrezka.net/238-subtitles/2-season/1-episode' },
    { level: 'B1-B2', kind: 'Сериал', title: 'Emily in Paris', desc: 'Карьера, маркетинг, путешествия и культура — лёгкий и стильный темп.', url: 'https://emily-paris-hdrezka.net/238-subtitles/1-season' },
    { level: 'B1-B2', kind: 'Мультфильм', title: 'Inside Out (Головоломка)', desc: 'Эмоции и психология — потрясающая лексика для IELTS Speaking.', url: 'https://13aug.newdeaf.co/multfilm/5982-golovolomka-2015-subtitry.html' },
    { level: 'B1-B2', kind: 'Мультфильм', title: 'Kung Fu Panda', desc: 'Яркие диалоги, юмор и мотивационная лексика.', url: 'https://youtu.be/VO0_nhTWKpw' },
    { level: 'B1-B2', kind: 'Мультфильм', title: 'How to Train Your Dragon', desc: 'Дружба викинга и дракона — чистая выразительная речь.', url: '' },
    { level: 'B1-B2', kind: 'Мультфильм', title: 'Shrek', desc: 'Многослойный юмор и идиомы, которые часто встречаются у носителей.', url: 'https://13aug.godeaf.one/2927-shrjek-2001-subtitry.html' },
    // C1-C2
    { level: 'C1-C2', kind: 'Сериал', title: 'Sherlock (BBC)', desc: 'Быстрый британский акцент, логика и блестящая лексика.', url: 'https://lelang.su/english/series/serial-sherlok-na-anglijskom-s-anglijskimi-i-russkimi-subtitrami/' },
    { level: 'C1-C2', kind: 'Сериал', title: 'Game of Thrones', desc: 'Сложные диалоги, интриги и богатый литературный стиль.', url: 'https://lelang.su/english/series/igra-prestolov-na-anglijskom-s-subtitrami/' },
    { level: 'C1-C2', kind: 'Аниме / Фильм', title: 'Spirited Away', desc: 'Философская анимация Миядзаки в английском дубляже с субтитрами.', url: 'https://13aug.phys-kids.tv/414-unesennye-prizrakami-2001-subtitry-e4877.html' },
    { level: 'C1-C2', kind: 'Мультфильм', title: 'The Breadwinner', desc: 'Глубокая социальная драма — полезно для серьёзных тем IELTS.', url: 'https://my.mail.ru/mail/sachabaka/video/5/777.html' },
    { level: 'C1-C2', kind: 'Мультфильм', title: 'Kubo and the Two Strings', desc: 'Мифология, повествование и выразительный словарь.', url: 'https://inoriginal.cc/films/1737-kubo-and-the-two-strings-2016.html' }
  ];

  const SPEAKING_SERVICES = [
    { name: 'HelloTalk', tag: 'Языковой обмен', desc: 'Чат и голосовые с носителями английского по всему миру.', url: 'https://www.hellotalk.com/' },
    { name: 'Tandem', tag: 'Разговорная практика', desc: 'Подбор собеседников по интересам и уровню языка.', url: 'https://www.tandem.net/ru' },
    { name: 'Free4Talk', tag: 'Голосовые комнаты 24/7', desc: 'Бесплатные живые голосовые комнаты по уровням A2–C1 прямо в браузере.', url: 'https://www.free4talk.com/' },
    { name: 'Slowly', tag: 'Переписка письмами', desc: 'Спокойная практика Writing без стресса — виртуальные письма друзьям из других стран.', url: 'https://slowly.app/ru/' },
    { name: 'SpeakPal', tag: 'Speaking-клуб', desc: 'Онлайн-практика живого общения на английском.', url: 'https://speakpal.club/' },
    { name: 'ELSA Speak', tag: 'Произношение (ИИ)', desc: 'Тренировка чистого акцента и сложных звуков.', url: 'https://elsaspeak.com/en/' },
    { name: 'Ororo.tv', tag: 'Сериалы с субтитрами', desc: 'Просмотр сериалов с интерактивным переводом слов по клику.', url: 'https://ororo.tv/ru/shows' }
  ];

  // =========================================================================
  // 7. COMPLETE VERBATIM RELITALK VOCABULARY BANK (~310+ EN-RU CARDS)
  // =========================================================================
  function pack(topic, level, pairs) {
    return pairs.map((p, idx) => ({
      id: `rt_${topic}_${idx + 1}`,
      topic,
      level,
      word: p[0],
      ru: p[1],
      example: p[2] || ''
    }));
  }

  const VOCAB_CATEGORIES = [
    { id: 'all', label: 'Все слова', icon: '📚' },
    { id: 'my_words', label: 'Мои из ReLiTalk', icon: '⭐' },
    { id: 'podcasts', label: 'Из подкастов', icon: '🎧' },
    { id: 'health', label: 'Здоровье', icon: '🏥' },
    { id: 'business', label: 'Бизнес и IT', icon: '💼' },
    { id: 'sport', label: 'Спорт', icon: '⚽' },
    { id: 'transport', label: 'Транспорт', icon: '✈️' },
    { id: 'hotel', label: 'Отель', icon: '🏨' },
    { id: 'feelings', label: 'Ощущения', icon: '💬' },
    { id: 'weather', label: 'Погода', icon: '🌤️' },
    { id: 'emergencies', label: 'ЧС и помощь', icon: '🚨' },
    { id: 'level2_adj', label: 'Урок 7 (Adj)', icon: '✨' },
    { id: 'ielts_core', label: 'IELTS Core', icon: '🎓' },
    { id: 'custom', label: 'Мои добавленные', icon: '➕' }
  ];

  const VOCAB_BANK = [
    // Student's 12 personal ReLiTalk words ("Мои слова")
    ...pack('my_words', 'A1–A2', [
      ['babies', 'младенцы / малыши (мн. ч. от baby)', 'Plural rule: consonant + y → -ies.'],
      ['cities', 'города (мн. ч. от city)', 'Astana and Almaty are big cities.'],
      ['ladies', 'дамы / леди (мн. ч. от lady)', 'Good evening, ladies and gentlemen!'],
      ['nervous', 'нервный / взволнованный', 'I felt nervous before the exam.'],
      ['embarrassed', 'смущённый / неловко себя чувствующий', 'He was embarrassed when he forgot her name.'],
      ['proud', 'гордый', 'My parents are proud of my progress.'],
      ['shining', 'сияющий / светит (о солнце)', 'The sun is shining brightly today.'],
      ['uppercase letter', 'заглавная буква', 'Start every sentence with an uppercase letter.'],
      ['alphabet', 'алфавит', 'There are 26 letters in the English alphabet.'],
      ['tea', 'чай', 'Would you like a cup of tea?'],
      ['You are a manager.', 'Ты менеджер. / Вы менеджер.', 'Present Simple with verb "to be".'],
      ['YouTube', 'Ютуб (видеоплатформа)', 'I watch English podcasts on YouTube.']
    ]),

    // Current Lesson 7 (Level 2) — 25 core adjectives
    ...pack('level2_adj', 'A2', [
      ['expensive', 'дорогой', 'This laptop is expensive, but very fast.'],
      ['cheap', 'дешёвый', 'This phone case is cheap and useful.'],
      ['smart', 'умный', 'Smart devices save a lot of time.'],
      ['noisy', 'шумный', 'That café is too noisy for studying.'],
      ['quiet', 'тихий', 'The library is a quiet place to read.'],
      ['heavy', 'тяжёлый', 'My school backpack is quite heavy.'],
      ['light', 'лёгкий (по весу)', 'A portable tablet is very light.'],
      ['fast', 'быстрый', 'We need a fast internet connection.'],
      ['slow', 'медленный', 'My old computer was too slow.'],
      ['big', 'большой', 'This is a big modern screen.'],
      ['small', 'маленький', 'A small notebook fits in my pocket.'],
      ['clean', 'чистый', 'Keep your desk clean while studying.'],
      ['dirty', 'грязный', 'My sneakers got dirty in the rain.'],
      ['colorful', 'разноцветный / яркий', 'These colorful flashcards help me memorize words.'],
      ['modern', 'современный', 'Astana IT University has a modern campus.'],
      ['old', 'старый', 'I replaced my old headphones.'],
      ['new', 'новый', 'I started a new chapter today.'],
      ['broken', 'сломанный', 'The charger is broken, I need a new one.'],
      ['useful', 'полезный', 'This English dictionary is really useful.'],
      ['hard', 'твёрдый / трудный', 'Hard work leads to great results.'],
      ['soft', 'мягкий', 'This chair has a soft cushion.'],
      ['important', 'важный', 'Regular sleep is very important.'],
      ['cool', 'крутой / прохладный', 'That is a really cool idea!'],
      ['thin', 'тонкий', 'Modern laptops are thin and light.'],
      ['portable', 'портативный / переносной', 'A portable speaker is great for trips.']
    ]),

    // 40 Podcast phrases
    ...PODCASTS.flatMap((pod) =>
      pod.phrases.map((ph, idx) => ({
        id: `rt_pod_${pod.num}_${idx + 1}`,
        topic: 'podcasts',
        level: 'B1–B2',
        word: ph[0],
        ru: ph[1],
        example: `Podcast ${pod.num}: ${pod.title}`
      }))
    ),

    // Health (48 verbatim items from ReLiTalk)
    ...pack('health', 'A2–B1', [
      ['Health', 'Здоровье'], ['Wellness', 'Благополучие'], ['Disease', 'Болезнь'], ['Symptom', 'Симптом'],
      ['Diagnosis', 'Диагноз'], ['Treatment', 'Лечение'], ['Medicine', 'Медицина / лекарство'], ['Prescription', 'Рецепт'],
      ['Recovery', 'Восстановление'], ['Prevention', 'Профилактика'], ['Nutrition', 'Питание'], ['Mental health', 'Ментальное здоровье'],
      ['Physical health', 'Физическое здоровье'], ['Chronic', 'Хронический'], ['Consultation', 'Консультация'], ['Vaccination', 'Вакцинация'],
      ['Emergency', 'Экстренная ситуация'], ['Doctor', 'Доктор'], ['Patient', 'Пациент'], ['Appointment', 'Запись (на приём)'],
      ['Examination', 'Осмотр'], ['Medical history', 'Медицинская история'], ['Check-up', 'Профилактический осмотр'], ['Referral', 'Направление'],
      ['Laboratory tests', 'Лабораторные анализы'], ['Blood pressure', 'Кровяное давление'], ['Pulse', 'Пульс'], ['Follow-up', 'Повторный визит'],
      ['Fever', 'Температура / жар'], ['Cough', 'Кашель'], ['Fatigue', 'Усталость'], ['Headache', 'Головная боль'],
      ['Nausea', 'Тошнота'], ['Dizziness', 'Головокружение'], ['Shortness of breath', 'Одышка'], ['Chest pain', 'Боль в груди'],
      ['Rash', 'Сыпь'], ['Sore throat', 'Боль в горле'], ['Flu', 'Грипп'], ['Cold', 'Простуда'],
      ['Diabetes', 'Диабет'], ['Hypertension', 'Гипертония'], ['Asthma', 'Астма'], ['Arthritis', 'Артрит'],
      ['Cancer', 'Рак'], ['Heart disease', 'Сердечно-сосудистые заболевания'], ['Allergies', 'Аллергия'], ['Depression', 'Депрессия']
    ]),

    // Business & Professions (deduplicated verbatim items from ReLiTalk)
    ...pack('business', 'B1', [
      ['What is your occupation?', 'Кем Вы работаете?'],
      ['Here is my business card.', 'Вот моя визитка.'],
      ['He is a workaholic.', 'Он трудоголик.'],
      ['She is hard-working.', 'Она трудяга.'],
      ['This is my dream job.', 'Я мечтаю об этой работе.'],
      ['This is a full-time position.', 'Эта работа на полный рабочий день.'],
      ['This is a part-time job.', 'Эта работа на неполный рабочий день.'],
      ['Here is my portfolio.', 'Вот моё портфолио.'],
      ['He has trouble at work.', 'У него проблемы на работе.'],
      ["It's a very competitive market.", 'На этом рынке очень большая конкуренция.'],
      ['I want my salary to be increased.', 'Я хочу, чтобы мне подняли зарплату.'],
      ['Have you prepared your CV?', 'Вы подготовили резюме?'],
      ['a teacher', 'Учитель'], ['a doctor', 'Врач'], ['an engineer', 'Инженер'], ['a nurse', 'Медсестра'],
      ['a lawyer', 'Адвокат'], ['an artist', 'Художник'], ['a musician', 'Музыкант'], ['a scientist', 'Учёный'],
      ['a chef', 'Шеф-повар'], ['a programmer', 'Программист'],
      ['Investment', 'Инвестиции'], ['Budgeting', 'Бюджетирование'], ['Revenue', 'Доход'], ['Expenses', 'Расходы'],
      ['Profit', 'Прибыль'], ['Financial Statements', 'Финансовая отчётность'], ['Cash Flow', 'Денежный поток'],
      ['Assets', 'Активы'], ['Liabilities', 'Обязательства'],
      ['Leadership', 'Лидерство'], ['Team Building', 'Построение команды'], ['Project Management', 'Управление проектами'],
      ['Strategic Planning', 'Стратегическое планирование'], ['Operations', 'Операции'], ['Human Resources (HR)', 'Человеческие ресурсы'],
      ['Performance Evaluation', 'Оценка производительности'], ['Decision Making', 'Принятие решений']
    ]),

    // Sport (33 verbatim items)
    ...pack('sport', 'A2', [
      ['Formula 1 racing', 'Автогонки Формула 1'], ['Body-building', 'Атлетическая гимнастика'], ['Basketball', 'Баскетбол', 'play basketball'],
      ['Baseball', 'Бейсбол', 'play baseball'], ['Windsurfing', 'Виндсёрфинг', 'go windsurfing'], ['Volleyball', 'Волейбол', 'play volleyball'],
      ['Volleyball net', 'Волейбольная сетка'], ['Dumbbells', 'Гантели'], ['Skating rink', 'Каток'], ['Hockey stick', 'Клюшка'],
      ['Equestrian sport', 'Конный спорт'], ['Long jump', 'Прыжки в длину'], ['Parachuting', 'Прыжки с парашютом'],
      ['Surfing', 'Сёрфинг', 'go surfing'], ['Snowboarding', 'Сноуборд', 'go snowboarding'], ['Competition', 'Соревнование'],
      ['Artistic gymnastics', 'Спортивная гимнастика', 'do gymnastics'], ['Weightlifting', 'Тяжёлая атлетика', 'do weightlifting'],
      ['Ice skating', 'Фигурное катание', 'go ice skating'], ['Football goal', 'Футбольные ворота'], ['World championship', 'Чемпионат мира'],
      ['Cycling', 'Езда на велосипеде', 'I go cycling on Friday.'], ['Tennis', 'Теннис', 'play tennis'], ['Boxing', 'Бокс', 'do boxing'],
      ['Shooting', 'Стрельба'], ['Judo', 'Дзюдо', 'do judo'], ['Golf', 'Гольф', 'play / go golfing'],
      ['Rowing', 'Гребля'], ['Alpine skiing', 'Катание на горных лыжах'], ['Table tennis', 'Настольный теннис', 'play table tennis'],
      ['Bowling', 'Боулинг', 'go bowling'], ['Athletics', 'Атлетика', 'do athletics'], ['Diving', 'Дайвинг', 'go diving']
    ]),

    // Transport (41 verbatim items)
    ...pack('transport', 'A2–B1', [
      ['Train', 'Поезд'], ['Rails', 'Рельсы'], ['Track', 'Путь'], ['Information', 'Справка'], ['Ticket', 'Билет'],
      ['Window seat', 'Место у окна'], ['Aisle seat', 'Место у прохода'], ['Sleeping car', 'Спальный вагон'],
      ['Passenger car', 'Вагон для сидения'], ['Dining car', 'Вагон-ресторан'],
      ['May I see your ticket, please?', 'Ваш билет, пожалуйста!'], ['Where is my compartment?', 'Где моё купе?'],
      ['One-way ticket, please', 'Билет в одну сторону, пожалуйста'], ['Roundtrip ticket', 'Билет в обе стороны'], ['Return ticket', 'Обратный билет'],
      ['Cruise ship (liner)', 'Круизный корабль (лайнер)'], ['Where can I board the ship?', 'Где я могу сесть на корабль?'],
      ['What time do we board?', 'Когда будет посадка?'], ['What time do you serve lunch?', 'В какое время вы подаёте обед?'],
      ['I am motion sick (travel sick)', 'Меня укачивает (морская болезнь)'], ['It will move away from the dock at 8:30 am', 'Он отчалит от пристани в 8:30 утра'],
      ['Airport', 'Аэропорт'], ['Terminal', 'Терминал'], ['Check-in', 'Регистрация'], ['Boarding pass', 'Посадочный талон'],
      ['Baggage claim', 'Выдача багажа'], ['Security check', 'Проверка безопасности'], ['Gate', 'Выход (на посадку)'],
      ['Flight', 'Рейс'], ['Departure', 'Вылет'], ['Arrival', 'Посадка / прибытие'], ['Delayed', 'Задержан'],
      ['Cancelled', 'Отменён'], ['Passport control', 'Паспортный контроль'], ['Customs', 'Таможня'], ['Luggage', 'Багаж'],
      ['Carry-on', 'Ручная кладь'], ['Pilot', 'Пилот'], ['Runway', 'Взлётно-посадочная полоса'], ['Tarmac', 'Перрон (лётное поле)']
    ]),

    // Hotel (43 verbatim items)
    ...pack('hotel', 'A2–B1', [
      ['Hotel', 'Отель'], ['Reservation', 'Бронирование'], ['Check-in', 'Заселение / регистрация'], ['Check-out', 'Выезд'],
      ['Lobby', 'Лобби / фойе'], ['Room service', 'Обслуживание номеров'], ['Suite', 'Люкс'], ['Single room', 'Одноместный номер'],
      ['Double room', 'Двухместный номер'], ['Twin room', 'Номер с двумя односпальными кроватями'], ['Amenities', 'Удобства / сервис'],
      ['Housekeeping', 'Уборка'], ['Reception', 'Ресепшен'], ['Concierge', 'Консьерж'], ['Booking', 'Бронь'],
      ['Cancellation', 'Отмена'], ['Rate', 'Тариф'], ['Deposit', 'Залог'], ['Key card', 'Ключ-карта'],
      ['Breakfast included', 'Завтрак включён'], ['Late check-out', 'Поздний выезд'],
      ['Can I make an online booking?', 'Могу я сделать заказ онлайн?'], ['How many stars is the hotel?', 'Сколько звёзд у вашего отеля?'],
      ['Can you have my shirts cleaned and ironed?', 'Вы можете постирать и погладить мои рубашки?'],
      ["I'll stay here for two weeks", 'Я пробуду здесь две недели'], ['What amenities do you offer?', 'Какой сервис вы предлагаете?'],
      ['Let us meet in the lobby at 7:00 PM', 'Давайте встретимся в фойе в 7 вечера'], ['Non-smoking', 'Для некурящих'],
      ['Date of arrival', 'Дата прибытия'], ['Date of departure', 'Дата отъезда'], ['Continental breakfast', 'Континентальный (лёгкий) завтрак'],
      ['Laundry service', 'Прачечная'], ['Dry cleaning', 'Химчистка'], ['Lounge', 'Гостиная / лаундж'], ['Porter', 'Швейцар'],
      ['Safety deposit box', 'Сейф для хранения ценностей'], ['Pets allowed', 'Разрешено проживание с животными'],
      ['Pets not allowed', 'Проживание с животными не разрешено'], ['Best hotel rates', 'Лучшие цены за гостиницу']
    ]),

    // Feelings (19 verbatim items)
    ...pack('feelings', 'A2', [
      ['How are you feeling?', 'Как самочувствие?'], ['I am all right. (I am OK)', 'Я в порядке.'],
      ['I feel so good!', 'Мне так хорошо!'], ['I feel so bad.', 'Мне так плохо.'],
      ['I am hot.', 'Мне жарко.'], ['I feel like sleeping.', 'Я бы, пожалуй, вздремнул.'],
      ['Am I bothering you?', 'Я Вам не мешаю?'], ['Are you sure?', 'Ты уверен?'],
      ["I'm not sure.", 'Я не уверен.'], ['I doubt it.', 'Я сомневаюсь в этом.'],
      ["That's incredible!", 'Это невероятно!'], ['This is impossible!', 'Этого не может быть!'],
      ["Don't worry.", 'Не волнуйся.'], ['Take it easy!', 'Успокойся! Расслабься!'],
      ['I am so upset.', 'Я так расстроен.'], ['She is radiant.', 'Она просто сияет.'],
      ['I am so happy!', 'Я так счастлив!'], ['I feel comfortable.', 'Я чувствую себя комфортно.'],
      ['Too bad.', 'Очень жаль.']
    ]),

    // Weather (20 verbatim items)
    ...pack('weather', 'A2', [
      ["What's the weather like today?", 'Какая сегодня погода?'], ['It’s a nice morning!', 'Прекрасное утро!'],
      ['It’s a fine day, isn’t it?', 'Хороший день, не так ли?'], ['It was cloudy this morning.', 'Сегодня утром было облачно.'],
      ['And now the sky is clear.', 'А сейчас небо чистое.'], ['The sun is coming out.', 'Погода проясняется (выходит солнце).'],
      ['The weather is getting warmer.', 'Погода становится теплее.'], ['It’s splendid weather, isn’t it?', 'Прекрасная погода, не так ли?'],
      ['I feel terribly cold.', 'Я ужасно замёрз.'], ['It’s raining very hard.', 'Идёт сильный дождь.'],
      ['I’m wet through.', 'Я совсем промок.'], ['It’s cold today.', 'Сегодня холодно.'],
      ['What is the forecast for today?', 'Какой прогноз на сегодня?'], ['Is it expected to rain tomorrow?', 'Завтра ожидается дождь?'],
      ['Sandstorm.', 'Песчаная буря.'], ['Wind speed is 12 meters per second.', 'Скорость ветра 12 метров в секунду.'],
      ['Snowstorm (blizzard) expected.', 'Ожидается сильный снегопад (метель).'], ['It’s pouring.', 'Идёт проливной дождь.'],
      ['It’s getting colder.', 'Становится холоднее.']
    ]),

    // Emergencies (13 verbatim items)
    ...pack('emergencies', 'A2–B1', [
      ['Please hurry, it’s an emergency!', 'Пожалуйста, скорее, это срочно!'],
      ['Call the police!', 'Вызовите полицию!'], ['Call an ambulance!', 'Вызовите скорую помощь!'],
      ['We’ve got a fire!', 'У нас пожар!'], ['We need to evacuate.', 'Нам нужна эвакуация.'],
      ["It's an explosion.", 'Произошёл взрыв.'], ['Something just blew up.', 'Здесь что-то только что взорвалось.'],
      ['I am so scared!', 'Я так боюсь!'], ['Don’t be afraid!', 'Не бойся!'],
      ['My address is...', 'Мой адрес...'], ['My phone number is...', 'Мой номер телефона...'],
      ["It's your fault.", 'Это ваша вина.'], ['Officer, can you help me?', 'Офицер, вы можете мне помочь?']
    ]),

    // IELTS Academic Core
    ...pack('ielts_core', 'B2–C1', [
      ['fluctuate', 'колебаться (о графике)', 'Gas generation fluctuated between 150 and 200 TWh.'],
      ['surge', 'резко вырасти', 'Renewable energy output surged over the twenty-year period.'],
      ['mitigate', 'смягчать (последствия)', 'Urban trees help mitigate summer heatwaves.'],
      ['ubiquitous', 'повсеместный', 'Smartphones have become ubiquitous in classrooms.'],
      ['consequently', 'следовательно', 'Costs rose sharply; consequently, demand declined.'],
      ['substantial', 'значительный', 'There was a substantial increase in international enrolments.'],
      ['account for', 'составлять (долю в %)', 'Housing accounted for 40% of household spending.'],
      ['outweigh the drawbacks', 'перевешивать минусы', 'The benefits of remote learning outweigh the drawbacks.'],
      ['play a crucial role in', 'играть ключевую роль в', 'Technology plays a crucial role in modern education.'],
      ['tackle an issue', 'решать проблему', 'Governments must cooperate to tackle climate change.']
    ])
  ];

  // =========================================================================
  // 8. 21 A-Z MOST FREQUENT WORDS PDF DICTIONARIES + 3 TRAVEL PHRASEBOOKS
  // =========================================================================
  const PDF_DICTIONARIES = [
    { letter: 'A', title: 'Словарь на букву A', url: 'https://drive.google.com/file/d/1qEfHnwgM5nwl6ecg-rW2r9uzaxmeoTf-/preview' },
    { letter: 'B', title: 'Словарь на букву B', url: 'https://drive.google.com/file/d/1bgTjre2ZWJGbnbM9Dyk_XkiM2mOZ7xAg/preview' },
    { letter: 'C', title: 'Словарь на букву C', url: 'https://drive.google.com/file/d/1AXjHkut_e_kUT1X4O7CTNlgcuMO0D6P-/preview' },
    { letter: 'D', title: 'Словарь на букву D', url: 'https://drive.google.com/file/d/1rqhE6WK-dDyunRy4nKrQE1WZpnM5IOyb/preview' },
    { letter: 'E', title: 'Словарь на букву E', url: 'https://drive.google.com/file/d/1g0eb-2EusZb8G1TztzSV9g0Cjc0Gtr2j/preview' },
    { letter: 'F', title: 'Словарь на букву F', url: 'https://drive.google.com/file/d/1apbB946S58TZA7po4JxR93GyEjDT2zi/preview' },
    { letter: 'G', title: 'Словарь на букву G', url: 'https://drive.google.com/file/d/1dkh_2-j-Wo6Sew4f6VWs-25iFBxyFRoZ/preview' },
    { letter: 'H', title: 'Словарь на букву H', url: 'https://drive.google.com/file/d/1Rx7SRVLZpI3Hsa3KOWxuG8fPlwUehcDX/preview' },
    { letter: 'J', title: 'Словарь на букву J', url: 'https://drive.google.com/file/d/12iDyGVTL3ixgm4s9PY6N1oVHMQQrj1JD/preview' },
    { letter: 'K', title: 'Словарь на букву K', url: 'https://drive.google.com/file/d/1YUsNSTQiWNf1fUPrRDAEYWvVIajXcNAI/preview' },
    { letter: 'L', title: 'Словарь на букву L', url: 'https://drive.google.com/file/d/18bJnIhez0ID7R5VX_jxzJZPg9MbaoZni/preview' },
    { letter: 'M', title: 'Словарь на букву M', url: 'https://drive.google.com/file/d/1Q7dj3AzoraO4Xm40RcTaUohFL-jZ61Hk/preview' },
    { letter: 'N', title: 'Словарь на букву N', url: 'https://drive.google.com/file/d/18vrHAAqGVafk4TmbkkV95gVim7Cy1zwa/preview' },
    { letter: 'P', title: 'Словарь на букву P', url: 'https://drive.google.com/file/d/1Aw4b2SiS4HjNkV69Roe3uMUcSb4hIHmo/preview' },
    { letter: 'Q', title: 'Словарь на букву Q', url: 'https://drive.google.com/file/d/1ocTFtj4IslS1ZMVsuNLXCNT51JuPDutz/preview' },
    { letter: 'R', title: 'Словарь на букву R', url: 'https://drive.google.com/file/d/11qKN2ynVUxKgiVMl1SxsR-q0kGWJsfIl/preview' },
    { letter: 'T', title: 'Словарь на букву T', url: 'https://drive.google.com/file/d/1S_hO-r1957D3EwGfGFSkzHhHXwJcmBVf/preview' },
    { letter: 'U', title: 'Словарь на букву U', url: 'https://drive.google.com/file/d/19elWlfNjXlsh4S8VWN6R1YE8v67OyIUV/preview' },
    { letter: 'V', title: 'Словарь на букву V', url: 'https://drive.google.com/file/d/1tigBTdaFdIFhLj57yhNFcchvr6tBhNi7/preview' },
    { letter: 'W', title: 'Словарь на букву W', url: 'https://drive.google.com/file/d/1X-pVL9Kmpkx-njbu0kS1Cd6Ap8H9GyfX/preview' },
    { letter: 'Y+Z', title: 'Словарь на буквы Y + Z', url: 'https://drive.google.com/file/d/1Laq63kZjbI4CREN3N0UibGvdpDyWcJb2/preview' }
  ];

  const TRAVEL_PHRASEBOOKS = [
    { title: 'Английский для путешественников (PDF)', url: 'https://drive.google.com/file/d/12J0K24sGlF9zQUZ6Ev6EJ-NK3D1PKBEF/preview' },
    { title: 'Разговорник для туристов (PDF)', url: 'https://drive.google.com/file/d/1WjxiwZzfdgG-TDxGcpZhV-sVi9bgv8VV/preview' },
    { title: 'Полезные фразочки на английском (PDF)', url: 'https://drive.google.com/file/d/1JBdedgSoou7o2aR3q7dUBB0lpBWniBHv/preview' }
  ];

  // =========================================================================
  // 9. STEP-BY-STEP GRAMMAR ROADMAP (LEVEL 2 -> LEVEL 3 -> B1 -> IELTS)
  // =========================================================================
  const GRAMMAR_ROADMAP = [
    {
      id: 'g_demonstratives',
      stage: 'level2',
      stageLabel: 'Level 2 • Твой Урок 7',
      title: 'This / That / These / Those & Порядок прилагательных',
      summaryRu: 'Как указывать на вещи рядом и далеко + куда ставить прилагательное в предложении.',
      rows: [
        ['This (этот — 1, рядом)', 'This is + ед. ч.', 'This is my new laptop. / Is this your bag?'],
        ['That (тот — 1, далеко)', 'That is + ед. ч.', 'That is a very modern building over there.'],
        ['These (эти — много, рядом)', 'These are + мн. ч.', 'These headphones are light and portable.'],
        ['Those (те — много, далеко)', 'Those are + мн. ч.', 'Those bikes are too expensive.'],
        ['Прилагательное + Сущ.', 'a/an + Adj + Noun', 'a fast computer (НЕ computer fast!)']
      ],
      pitfall: '❌ These is my phones → ✅ These are my phones (с these/those всегда are!).',
      quiz: [
        { q: 'Look at ____ smart watch on my wrist right here!', opts: ['this', 'that', 'these', 'those'], ans: 0, exp: 'Один предмет прямо рядом → this.' },
        { q: '____ books on the top shelf across the room are mine.', opts: ['This', 'That', 'These', 'Those'], ans: 3, exp: 'Много предметов далеко → those.' },
        { q: 'Choose the right word order:', opts: ['It is a phone modern.', 'It is a modern phone.', 'It is modern a phone.', 'Is a modern phone it.'], ans: 1, exp: 'Артикль + прилагательное + существительное: a modern phone.' }
      ]
    },
    {
      id: 'g_play_go_do',
      stage: 'level2',
      stageLabel: 'Level 2 • Из ReLiTalk',
      title: 'Глаголы Play / Go / Do со спортом и хобби',
      summaryRu: 'Золотое правило, чтобы никогда не путать, какой глагол ставить перед видом спорта.',
      rows: [
        ['PLAY', 'Командные игры и игры с мячом / настольные', 'play football, play basketball, play tennis, play chess'],
        ['GO', 'Виды спорта на -ing (движение)', 'go cycling, go swimming, go snowboarding, go diving'],
        ['DO', 'Индивидуальные, упражнения и боевые искусства', 'do judo, do karate, do yoga, do gymnastics, do athletics']
      ],
      pitfall: '❌ I play swimming every week → ✅ I go swimming every week (окончание -ing → go!).',
      quiz: [
        { q: 'I usually ____ cycling in the park on Friday.', opts: ['play', 'go', 'do', 'make'], ans: 1, exp: 'С видами спорта на -ing используем go: go cycling.' },
        { q: 'My brother wants to ____ judo this autumn.', opts: ['play', 'go', 'do', 'take'], ans: 2, exp: 'Боевые искусства (judo, karate, boxing) → do.' },
        { q: 'Can you ____ table tennis?', opts: ['play', 'go', 'do', 'have'], ans: 0, exp: 'Игры с мячом / ракеткой → play.' }
      ]
    },
    {
      id: 'g_time_prepositions',
      stage: 'level2',
      stageLabel: 'Level 2 • База',
      title: 'Предлоги времени (in / on / at) и Present Simple vs Continuous',
      summaryRu: 'Раз и навсегда запомни пирамиду AT → ON → IN и отличие «обычно» от «прямо сейчас».',
      rows: [
        ['AT (точная точка)', 'время, праздники, night', 'at 7:30, at noon, at night, at the weekend'],
        ['ON (дни и даты)', 'дни недели и конкретные даты', 'on Monday, on 23 January, on my birthday'],
        ['IN (крупные периоды)', 'месяцы, сезоны, годы, утро/вечер', 'in May, in winter, in 2027, in the morning'],
        ['Present Simple', 'привычки / расписание (V1 / V-s)', 'I study English every day. He works at IT.'],
        ['Present Continuous', 'прямо сейчас (am/is/are + V-ing)', 'I am preparing for my IELTS right now.']
      ],
      pitfall: '❌ I have an exam in Monday at 2027 → ✅ on Monday in 2027.',
      quiz: [
        { q: 'My English lesson starts ____ 7:00 PM ____ Wednesday.', opts: ['in / on', 'at / on', 'on / at', 'at / in'], ans: 1, exp: 'Точное время → at, день недели → on.' },
        { q: 'Look outside! It ____ heavily right now.', opts: ['rains', 'is raining', 'rain', 'rained'], ans: 1, exp: 'Действие прямо сейчас (Look! right now) → Present Continuous.' },
        { q: 'She usually ____ to school by bus.', opts: ['is going', 'go', 'goes', 'went'], ans: 2, exp: 'Регулярное действие (usually) + she → goes.' }
      ]
    },
    {
      id: 'g_past_can',
      stage: 'level2',
      stageLabel: 'Level 2 • Уроки 21–24',
      title: 'Past Simple (was/were, V2, did) & Can / Could',
      summaryRu: 'Как уверенно рассказывать о прошлых событиях и умениях — главная тема конца Level 2.',
      rows: [
        ['Past to be', 'was (I/he/she/it) • were (you/we/they)', 'It was cloudy this morning. We were at home.'],
        ['Past (+) глаголы', 'V-ed или 2-я форма (V2)', 'I finished Level 1. She went to Astana.'],
        ['Past (- / ?)', 'didn’t + V1 / Did + S + V1?', 'I didn’t see him. Did you watch the podcast?'],
        ['Can / Could', 'умение сейчас (can) / в прошлом (could)', 'I can code in Python. At 10, I couldn’t swim.']
      ],
      pitfall: '❌ Did you went there? → ✅ Did you go there? (после did всегда 1-я форма глагола!).',
      quiz: [
        { q: '____ you finish your homework yesterday evening?', opts: ['Do', 'Were', 'Did', 'Have'], ans: 2, exp: 'Вопрос в Past Simple с обычным глаголом finish → Did.' },
        { q: 'He ____ buy the expensive jacket because he wanted to save money.', opts: ["didn't", "wasn't", "don't", "didn't bought"], ans: 0, exp: 'Отрицание в Past Simple: didn’t + V1 (buy).' },
        { q: 'When I was six, I ____ ride a bicycle without help.', opts: ['can', 'could', 'did', 'was'], ans: 1, exp: 'Умение в прошлом → could.' }
      ]
    },
    {
      id: 'g_tenses_b1',
      stage: 'b1',
      stageLabel: 'Level 3 → B1',
      title: 'Present Perfect vs Past Simple & Future (will / going to)',
      summaryRu: 'Самая частая ловушка на B1 и IELTS: когда сказать «I did», а когда «I have done».',
      rows: [
        ['Past Simple', 'точное время в прошлом (yesterday, in 2024)', 'In 2025, I passed my 9th grade exams.'],
        ['Present Perfect', 'опыт / результат к сегодня (ever, already, since, for)', 'I have already completed 37 lessons in ReLiTalk.'],
        ['Past Perfect', 'действие раньше другого в прошлом (had + V3)', 'Before 2020, coal had dominated energy supply.'],
        ['going to', 'заранее решённый план', 'I am going to apply to Astana IT University.'],
        ['will + V1', 'спонтанное решение / прогноз', 'AI will probably change future classrooms.']
      ],
      pitfall: '❌ I have finished it yesterday → ✅ I finished it yesterday (есть слово yesterday → только Past Simple!).',
      quiz: [
        { q: 'Over the past two years, my English ____ significantly.', opts: ['improved', 'has improved', 'improves', 'is improve'], ans: 1, exp: 'Период до настоящего момента (Over the past two years) → Present Perfect.' },
        { q: 'In 2022, researchers ____ 192 wallets in 16 cities.', opts: ['have dropped', 'dropped', 'drop', 'were drop'], ans: 1, exp: 'Конкретный год в прошлом (In 2022) → Past Simple.' },
        { q: 'I have already decided: I ____ study Computer Science.', opts: ['am going to', 'will probably', 'studied', 'have'], ans: 0, exp: 'Уже принятый план → am going to.' }
      ]
    },
    {
      id: 'g_modals_b1',
      stage: 'b1',
      stageLabel: 'Level 3 → B1',
      title: 'Модальные глаголы (should / must / have to / might)',
      summaryRu: 'Советы друзьям, строгие правила, обязанности и вежливые предположения.',
      rows: [
        ['should / shouldn’t', 'совет, рекомендация', 'You should sleep 8 hours before an exam.'],
        ['must / have to', 'обязанность / строгое правило', 'Candidates must show their original ID card.'],
        ['mustn’t vs don’t have to', 'запрещено vs необязательно', 'You mustn’t use a phone. You don’t have to wear a tie.'],
        ['may / might / could', 'вероятность (очень любят в IELTS!)', 'Regular reading might boost your Band score quickly.']
      ],
      pitfall: '❌ You mustn’t pay (когда «необязательно платить») → ✅ You don’t have to pay (mustn’t = строго запрещено!).',
      quiz: [
        { q: 'Entrance to the library is free, so you ____ pay.', opts: ["mustn't", "don't have to", 'should', 'cannot'], ans: 1, exp: 'Нет необходимости → don’t have to.' },
        { q: 'During the AET exam, you ____ open other browser tabs.', opts: ["don't have to", "mustn't", 'might', 'should'], ans: 1, exp: 'Строгий запрет → mustn’t.' },
        { q: 'If you feel tired every morning, you ____ go to bed earlier.', opts: ['should', 'mustn’t', 'have', 'did'], ans: 0, exp: 'Дружеский совет → should.' }
      ]
    },
    {
      id: 'g_conditionals',
      stage: 'b1',
      stageLabel: 'B1 → IELTS',
      title: 'Conditionals (0, 1, 2, 3) — Условные предложения',
      summaryRu: 'Как красиво рассуждать о последствиях и гипотезах в Speaking Part 3 и Writing Task 2.',
      rows: [
        ['Zero (факт)', 'If + Present, Present', 'If you heat ice, it melts.'],
        ['First (реально)', 'If + Present, will + V1', 'If I practice 30 minutes a day, I will reach B1 fast.'],
        ['Second (воображаемо)', 'If + Past Simple, would + V1', 'If cities planted more trees, summers would be cooler.'],
        ['Third (прошлое)', 'If + had V3, would have V3', 'If they had checked the forecast, they would have taken umbrellas.']
      ],
      pitfall: '❌ If I will have time, I will call you → ✅ If I have time, I will call you (после if не ставим will!).',
      quiz: [
        { q: 'If students ____ podcasts daily, their listening will improve quickly.', opts: ['will listen to', 'listen to', 'listened to', 'had listened'], ans: 1, exp: 'First Conditional: после if всегда Present Simple.' },
        { q: 'If universities ____ more coding labs, graduates would be better prepared.', opts: ['offer', 'offered', 'will offer', 'have offered'], ans: 1, exp: 'Second Conditional (would be → if + Past Simple).' },
        { q: 'If she ____ earlier, she would not have missed the train.', opts: ['left', 'leaves', 'had left', 'would leave'], ans: 2, exp: 'Third Conditional о прошлом (would not have missed → if + had V3).' }
      ]
    },
    {
      id: 'g_ielts_passive_linkers',
      stage: 'ielts',
      stageLabel: 'IELTS & AITU AET',
      title: 'Passive Voice & Академические связки (Band 7–8)',
      summaryRu: 'Страдательный залог для описания процессов и связки, которые сразу поднимают Coherence & Cohesion.',
      rows: [
        ['Passive (be + V3)', 'когда важнее действие, чем кто его сделал', 'Wallets were dropped in 16 cities. Water is filtered.'],
        ['Контраст', 'However, / Whereas / Although / Despite + сущ.', 'Whereas coal fell sharply, solar power surged.'],
        ['Причина и следствие', 'Consequently, / Therefore, / Due to + сущ.', 'Costs rose; consequently, fewer people travelled.'],
        ['Добавление аргумента', 'Furthermore, / Moreover, / In addition,', 'Moreover, one-to-one AI tutors save valuable time.']
      ],
      pitfall: '❌ Despite it rained, we went out → ✅ Although it rained (или Despite the rain) — после despite только существительное/V-ing!',
      quiz: [
        { q: 'In the 2022 study, 11 out of 12 wallets ____ to their owners.', opts: ['returned', 'were returned', 'are returning', 'have return'], ans: 1, exp: 'Кошельки были возвращены (прошлое) → Past Simple Passive (were returned).' },
        { q: '____ renewable energy grew rapidly, coal production fell by half.', opts: ['Despite', 'Whereas', 'Because of', 'During'], ans: 1, exp: 'Whereas соединяет две полные части предложения для контраста.' },
        { q: '____ the heavy rain, the match continued.', opts: ['Although', 'Despite', 'Whereas', 'However'], ans: 1, exp: 'Перед существительным (the heavy rain) ставим Despite.' }
      ]
    }
  ];

  window.EnglishRelitalkData = {
    RELITALK_URLS,
    COURSE_LEVELS,
    BOOKS,
    EXTRA_READING_SITES,
    PODCASTS,
    EXTRA_PODCASTS,
    COURSE_AUDIO_TRACKS,
    COURSE_ARTICLES,
    SERIES_MEDIA,
    SPEAKING_SERVICES,
    VOCAB_CATEGORIES,
    VOCAB_BANK,
    PDF_DICTIONARIES,
    TRAVEL_PHRASEBOOKS,
    GRAMMAR_ROADMAP
  };
})();
