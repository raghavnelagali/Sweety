export const getTodayDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const getPart = (type) =>
        parts.find(part => part.type === type)?.value;

    return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};

export const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    }).format(
        new Date(`${date.slice(0, 10)}T00:00:00Z`)
    );
};