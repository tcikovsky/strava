function decimalMinutesToMinSec(decimalMinutes) {
  const minutes = Math.floor(decimalMinutes);
  const decimalPart = decimalMinutes - minutes;
  let seconds = decimalPart * 60;
  seconds = Math.round(seconds);
  if (seconds === 60) {
    return `${minutes + 1}:00`;
  }
  const formattedSeconds = seconds.toString().padStart(2, '0');
  return `${minutes}:${formattedSeconds}`;
}

export { decimalMinutesToMinSec }