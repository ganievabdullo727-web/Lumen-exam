const dictionary = {
  home: ["Главная", "Асосӣ", "Home"],
  movies: ["Афиша", "Филмҳо", "Movies"],
  schedule: ["Расписание", "Ҷадвал", "Schedule"],
  theme: ["Тема", "Мавзӯъ", "Theme"],
  now: ["Сейчас в кино", "Ҳоло дар кино", "Now showing"],
  selectSession: ["Выбрать сеанс", "Интихоби сеанс", "Select showtime"],
  allMovies: ["Все фильмы", "Ҳамаи филмҳо", "All movies"],
  watchMovies: ["Смотреть афишу", "Дидани филмҳо", "Explore movies"],
  duration: ["{count} мин.", "{count} дақ.", "{count} min"],
  sciFi: ["Фантастика", "Фантастика", "Sci-fi"],
  fantasy: ["Фэнтези", "Фэнтези", "Fantasy"],
  action: ["Боевик", "Ҷангӣ", "Action"],
  drama: ["Драма", "Драма", "Drama"],
  experience: [
    "Кино — больше, чем экран.",
    "Кино бештар аз экран аст.",
    "Cinema is more than a screen."
  ],
  experienceText: [
    "Выберите фильм, исследуйте 3D-кинозал и найдите идеальное место.",
    "Филмро интихоб кунед, толори 3D-ро омӯзед ва ҷойи мувофиқро ёбед.",
    "Choose a movie, explore the 3D cinema and find your perfect seat."
  ],
  explore: ["Исследовать сеансы", "Дидани сеансҳо", "Explore showtimes"],
  chooseMovie: [
    "Выберите свою следующую киноисторию.",
    "Филми навбатии худро интихоб кунед.",
    "Discover your next cinema experience."
  ],
  countMovies: [
    "Фильмов в прокате: {count}",
    "Филмҳо: {count}",
    "Movies showing: {count}"
  ],
  chooseTime: [
    "Найдите удобное время для кино.",
    "Вақти мувофиқро интихоб кунед.",
    "Find your perfect showtime."
  ],
  start: ["Начало", "Оғоз", "Start"],
  selectSeat: ["Выбрать место", "Интихоби ҷой", "Select seat"],
  backMovies: ["Вся афиша", "Ҳамаи филмҳо", "All movies"],
  backMovie: ["Вернуться к фильму", "Бозгашт ба филм", "Back to movie"],
  chooseSession: ["Выберите сеанс", "Сеансро интихоб кунед", "Choose a showtime"],
  openHall: ["Открыть 3D-зал", "Кушодани толори 3D", "Open 3D theatre"],
  noSessions: [
    "Пока нет доступных сеансов.",
    "Ҳоло сеансҳо дастрас нестанд.",
    "No showtimes available."
  ],
  screen: ["ЭКРАН", "ЭКРАН", "SCREEN"],
  selected: ["Выбрано", "Интихоб шуд", "Selected"],
  unavailable: ["Недоступно", "Дастнорас", "Unavailable"],
  selectedSeats: ["Выбранные места", "Ҷойҳои интихобшуда", "Selected seats"],
  chooseSeat: [
    "Выберите свободное кресло.",
    "Ҷойи холиро интихоб кунед.",
    "Choose an available seat."
  ],
  total: ["Общая стоимость", "Нархи умумӣ", "Total price"],
  clear: ["Очистить выбор", "Тоза кардани интихоб", "Clear selection"],
  ticket: ["Ваш 3D-билет", "Чиптаи 3D-и шумо", "Your 3D ticket"],
  ticketEmpty: [
    "Выберите место для просмотра билета",
    "Барои дидани чипта ҷойро интихоб кунед",
    "Select a seat to preview your ticket"
  ],
  preview: [
    "Предпросмотр билета. Не является бронированием.",
    "Пешнамоиши чипта. Бронкунӣ нест.",
    "Ticket preview. Not a reservation."
  ],
  row: ["Ряд", "Қатор", "Row"],
  seat: ["Место", "Ҷой", "Seat"],
  left: ["Слева", "Чап", "Left"],
  right: ["Справа", "Рост", "Right"],
  center: ["Центр", "Марказ", "Center"],
  front: ["Передние ряды", "Қаторҳои пеш", "Front rows"],
  middle: ["Средние ряды", "Қаторҳои миёна", "Middle rows"],
  back: ["Задние ряды", "Қаторҳои қафо", "Back rows"],
  controls: [
    "Вращайте зал мышью, приближайте колесом и нажимайте на кресла.",
    "Толорро бо муш гардонед ва ҷойҳоро интихоб кунед.",
    "Rotate, zoom and click seats to select them."
  ]
} as const;

export function getDictionary(locale: "ru" | "tg" | "en") {
  const index = locale === "tg" ? 1 : locale === "en" ? 2 : 0;

  return Object.fromEntries(
    Object.entries(dictionary).map(([key, values]) => [
      key,
      values[index],
    ])
  );
}