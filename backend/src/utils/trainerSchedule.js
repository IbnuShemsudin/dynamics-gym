export const getDayName = (date) => {
  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  return days[new Date(date).getDay()];
};


export const timeToMinutes = (time) => {
  if (!time || !time.includes(":")) {
    return null;
  }

  const [hours, minutes] =
    time.split(":").map(Number);

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  return (
    hours * 60 + minutes
  );
};


export const isTrainerAvailable =
  (trainer, date, startTime, endTime) => {
    if (!trainer?.schedule) {
      return {
        available: true,
      };
    }

    const dayName =
      getDayName(date);

    const scheduleDay =
      trainer.schedule.find(
        (day) =>
          day.day === dayName
      );

    // No schedule entry
    if (!scheduleDay) {
      return {
        available: false,
        reason:
          "Trainer has no schedule for this day.",
      };
    }

    // Day off
    if (!scheduleDay.enabled) {
      return {
        available: false,
        reason:
          "Trainer is not scheduled to work on this day.",
      };
    }

    const requestedStart =
      timeToMinutes(startTime);

    const requestedEnd =
      timeToMinutes(endTime);

    const scheduleStart =
      timeToMinutes(
        scheduleDay.startTime
      );

    const scheduleEnd =
      timeToMinutes(
        scheduleDay.endTime
      );

    if (
      requestedStart === null ||
      requestedEnd === null ||
      scheduleStart === null ||
      scheduleEnd === null
    ) {
      return {
        available: false,
        reason:
          "Invalid time format.",
      };
    }

    if (
      requestedEnd <=
      requestedStart
    ) {
      return {
        available: false,
        reason:
          "Session end time must be after start time.",
      };
    }

    if (
      requestedStart <
        scheduleStart ||
      requestedEnd >
        scheduleEnd
    ) {
      return {
        available: false,
        reason:
          `Trainer is available from ${scheduleDay.startTime} to ${scheduleDay.endTime}.`,
      };
    }

    return {
      available: true,
    };
  };