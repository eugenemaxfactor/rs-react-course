export function getWeatherDescription(weatherCode: number): string {
  switch (weatherCode) {
    case 0:
      return 'Ясно';

    case 1:
      return 'Преимущественно ясно';

    case 2:
      return 'Переменная облачность';

    case 3:
      return 'Пасмурно';

    default:
      return 'Неизвестная погода';
  }
}
