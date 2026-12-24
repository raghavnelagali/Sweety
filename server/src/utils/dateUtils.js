export const getTodayDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const year = parts.find(
        (part) => part.type === "year"
    ).value;

    const month = parts.find(
        (part) => part.type === "month"
    ).value;

    const day = parts.find(
        (part) => part.type === "day"
    ).value;

    return `${year}-${month}-${day}`;
};


export const isValidDate = (value) => {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        value.startsWith("0000")
    ) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) {
        return false;
    }

    return date.toISOString().slice(0, 10) === value;
};


export const isFutureDate = (value) => {
    return value > getTodayDate();
};

export const getDailyRange = (date) => {
    return {
        startDate: date,
        endDate: date
    };
};


export const getMonthToDateRange = (date) => {
    return {
        startDate: `${date.slice(0, 7)}-01`,
        endDate: date
    };
};


export const getPreviousMonthRange = (date) => {
    const selectedDate = new Date(
        `${date}T00:00:00.000Z`
    );

    const start = new Date(selectedDate);

    start.setUTCDate(1);

    start.setUTCMonth(start.getUTCMonth() - 1);

    const end = new Date(selectedDate);

    end.setUTCDate(0);

    return {
        startDate: start.toISOString().slice(0, 10),
        endDate: end.toISOString().slice(0, 10)
    };
};