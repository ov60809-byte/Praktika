const EMOTION_POOL = ['joy', 'calm', 'neutral', 'sad', 'anxiety', 'anger'];
const PRIORITIES = ['low', 'medium', 'high'];

const LOCATIONS = [
  { city: 'Москва', address: 'ул. Тверская, 12', lat: 55.7648, lng: 37.6055 },
  { city: 'Москва', address: 'Парк Горького, Крымский Вал, 9', lat: 55.7298, lng: 37.6012 },
  { city: 'Москва', address: 'Патриаршие пруды, 7', lat: 55.7639, lng: 37.5924 },
  { city: 'Санкт-Петербург', address: 'Невский проспект, 28', lat: 59.9356, lng: 30.3259 },
  { city: 'Москва', address: 'ВДНХ, проспект Мира, 119', lat: 55.8263, lng: 37.6377 },
];

const CONTACTS = [
  { name: 'Аня Смирнова', phone: '+7 (999) 123-45-67', relation: 'Подруга' },
  { name: 'Дмитрий Волков', phone: '+7 (916) 555-19-84', relation: 'Коллега' },
  { name: 'Елена Козлова', phone: '+7 (903) 777-22-11', relation: 'Психолог' },
  { name: 'Максим Орлов', phone: '+7 (926) 404-00-12', relation: 'Брат' },
  { name: 'Личный дневник', phone: '+7 (900) 000-00-00', relation: 'Саморефлексия' },
];

const SAMPLE_TEXTS = [
  'Отличный продуктивный день, закрыл сложную задачу по практике и погулял в парке.',
  'Немного устал к вечеру, но спокойная музыка и чай помогли восстановиться.',
  'Обычный рабочий день, без резких перепадов настроения. Всё идёт по плану.',
  'Грустно из-за пасмурной погоды, хочется побольше солнца и отдыха.',
  'Переживал перед сдачей проекта, но после проверки стало намного легче.',
  'Раздражали пробки по дороге домой, вечером решил отдохнуть от экранов.',
  'Встретились с друзьями в кофейне, много смеялись и строили планы на выходные.',
  'Утренняя пробежка зарядила энергией на весь день!',
];

const SAMPLE_PHOTOS = [
  null,
  'https://unsplash.com',
  'https://unsplash.com',
  null,
  'https://unsplash.com',
];

export const MOCK_NOTES = Array.from({ length: 35 }, (_, idx) => {
  const day = String(30 - (idx % 28)).padStart(2, '0');
  const month = idx < 20 ? '12' : '11';
  const dateStr = `${day}.${month}.2026`;
  const emotionId = EMOTION_POOL[idx % EMOTION_POOL.length];
  const loc = LOCATIONS[idx % LOCATIONS.length];
  const contact = CONTACTS[idx % CONTACTS.length];
  const priority = PRIORITIES[idx % PRIORITIES.length];
  const photo = SAMPLE_PHOTOS[idx % SAMPLE_PHOTOS.length];

  return {
    id: `mock-note-${1000 + idx}`,
    emotionId,
    text: `${SAMPLE_TEXTS[idx % SAMPLE_TEXTS.length]} (Запись #${35 - idx})`,
    date: dateStr,
    priority,
    photo,
    photos: photo ? [photo] : [],
    contact,
    address: `${loc.city}, ${loc.address}`,
    coordinates: {
      latitude: loc.lat,
      longitude: loc.lng,
    },
    statusHistory: [
      {
        status: 'created',
        emotionId: 'neutral',
        changedAt: `${dateStr} 09:30`,
        comment: 'Создана первичная отметка настроения',
      },
      {
        status: 'updated',
        emotionId,
        changedAt: `${dateStr} 20:15`,
        comment: 'Итоговое состояние зафиксировано в конце дня',
      },
    ],
  };
});
