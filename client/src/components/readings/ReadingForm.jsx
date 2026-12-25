import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";

import { TIME_SLOTS } from "../../constants/timeSlots";
import { getTodayDate } from "../../utils/dateUtils";
import { getReadings } from "../../api/readings.api";
import { getErrorMessage } from "../../utils/errorUtils";

const ReadingForm = ({
    initialValues,
    readingId,
    onSubmit,
    submitLabel = "Save reading"
}) => {
    const [serverError, setServerError] = useState("");
    const [occupiedSlots, setOccupiedSlots] = useState([]);
    const [checkingSlots, setCheckingSlots] = useState(false);
    const [slotError, setSlotError] = useState("");

    const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
} = useForm({
    defaultValues: initialValues || {
        reading_date: getTodayDate(),
        time_slot: "",
        glucose_value: ""
    }
});

    const selectedDate = useWatch({
    control,
    name: "reading_date"
});

const selectedSlot = useWatch({
    control,
    name: "time_slot"
});

    useEffect(() => {
        let active = true;

        const loadSlots = async () => {
            setOccupiedSlots([]);
            setSlotError("");

            if (!selectedDate || selectedDate > getTodayDate()) {
                setCheckingSlots(false);
                return;
            }

            setCheckingSlots(true);

            try {
                const response = await getReadings(selectedDate);

                const slots = response.data
                    .filter(
                        reading =>
                            String(reading.id) !== String(readingId)
                    )
                    .map(reading => reading.time_slot);

                if (active) {
                    setOccupiedSlots(slots);
                }
            } catch {
                if (active) {
                    setSlotError(
                        "Unable to check slot availability. The server will validate your reading."
                    );
                }
            } finally {
                if (active) {
                    setCheckingSlots(false);
                }
            }
        };

        loadSlots();

        return () => {
            active = false;
        };
    }, [selectedDate, readingId]);

    const allSlotsOccupied = occupiedSlots.length >= 4;

    const submitForm = async (data) => {
        setServerError("");

        try {
            await onSubmit({
                reading_date: data.reading_date,
                time_slot: data.time_slot,
                glucose_value: Number(data.glucose_value)
            });
        } catch (error) {
            setServerError(getErrorMessage(error));
        }
    };

    return (
        <form
            onSubmit={handleSubmit(submitForm)}
            noValidate
        >
            {serverError && (
                <div className="alert alert-danger" role="alert">
                    {serverError}
                </div>
            )}

            <div className="mb-4">
                <label
                    htmlFor="reading-date"
                    className="form-label"
                >
                    Reading date
                </label>

                <input
                    id="reading-date"
                    type="date"
                    max={getTodayDate()}
                    className={`form-control ${
                        errors.reading_date ? "is-invalid" : ""
                    }`}
                    {...register("reading_date", {
                        required: "Please select a date.",
                        validate: value =>
                            value <= getTodayDate() ||
                            "Date cannot be in the future."
                    })}
                />

                <div className="invalid-feedback">
                    {errors.reading_date?.message}
                </div>
            </div>

            <fieldset className="mb-4">
                <legend className="form-label">
                    Time slot
                </legend>

                {checkingSlots && (
                    <p className="small text-secondary">
                        Checking available slots...
                    </p>
                )}

                {slotError && (
                    <p className="small text-warning">
                        {slotError}
                    </p>
                )}

                {allSlotsOccupied && (
                    <div className="alert alert-warning">
                        You can add only 4 readings per day.
                    </div>
                )}

                <div className="row g-3">
                    {TIME_SLOTS.map(slot => {
                        const occupied = occupiedSlots.includes(
                            slot.value
                        );

                        return (
                            <div
                                className="col-sm-6"
                                key={slot.value}
                            >
                                <label
                                    className={`slot-option ${
                                        selectedSlot === slot.value
                                            ? "slot-selected"
                                            : ""
                                    } ${
                                        occupied
                                            ? "slot-occupied"
                                            : ""
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        value={slot.value}
                                        disabled={occupied}
                                        {...register("time_slot", {
                                            required:
                                                "Please select a time slot.",
                                            validate: value =>
                                                !occupiedSlots.includes(value) ||
                                                "This time slot already has a reading."
                                        })}
                                    />

                                    <i className={`bi ${slot.icon}`} />

                                    <div>
                                        <span>{slot.label}</span>

                                        {occupied && (
                                            <small className="d-block text-secondary">
                                                Already recorded
                                            </small>
                                        )}
                                    </div>
                                </label>
                            </div>
                        );
                    })}
                </div>

                {errors.time_slot && (
                    <p className="text-danger small mt-2">
                        {errors.time_slot.message}
                    </p>
                )}
            </fieldset>

            <div className="mb-4">
                <label
                    htmlFor="glucose-value"
                    className="form-label"
                >
                    Glucose value
                </label>

                <div className="input-group">
                    <input
                        id="glucose-value"
                        type="number"
                        min="40"
                        max="600"
                        step="1"
                        placeholder="Enter glucose value"
                        className={`form-control ${
                            errors.glucose_value ? "is-invalid" : ""
                        }`}
                        {...register("glucose_value", {
                            required:
                                "Please enter a glucose value.",
                            validate: {
                                wholeNumber: value =>
                                    Number.isInteger(Number(value)) ||
                                    "Value must be a whole number.",
                                range: value =>
                                    (
                                        Number(value) >= 40 &&
                                        Number(value) <= 600
                                    ) ||
                                    "Value must be between 40 and 600 mg/dl."
                            }
                        })}
                    />

                    <span className="input-group-text">
                        mg/dl
                    </span>
                </div>

                {errors.glucose_value ? (
                    <p className="text-danger small mt-1">
                        {errors.glucose_value.message}
                    </p>
                ) : (
                    <small className="text-secondary">
                        Enter a whole number between 40 and 600.
                    </small>
                )}
            </div>

            <div className="d-flex flex-wrap gap-2">
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                        isSubmitting ||
                        checkingSlots ||
                        allSlotsOccupied
                    }
                >
                    <i className="bi bi-check-circle me-2" />

                    {isSubmitting
                        ? "Saving..."
                        : submitLabel}
                </button>

                <Link
                    to="/readings"
                    className="btn btn-outline-secondary px-4"
                >
                    Cancel
                </Link>
            </div>
        </form>
    );
};

export default ReadingForm;