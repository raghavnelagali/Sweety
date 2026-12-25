export const TIME_SLOTS = [
    {
        value: "morning",
        label: "Morning (fasting)",
        icon: "bi-sunrise"
    },
    {
        value: "after_breakfast",
        label: "After breakfast",
        icon: "bi-cup-hot"
    },
    {
        value: "after_lunch",
        label: "After lunch",
        icon: "bi-sun"
    },
    {
        value: "after_dinner",
        label: "After dinner",
        icon: "bi-moon-stars"
    }
];

export const getSlotLabel = (value) => {
    return TIME_SLOTS.find(
        slot => slot.value === value
    )?.label || value;
};