import {
  type Birthdate,
  birthYears,
  daysInMonth,
  MONTHS,
  normalizeBirthdate,
  range,
} from '@/lib/birthdate';

interface PartProps {
  name: keyof Birthdate;
  title: string;
  placeholder: string;
  className: string;
  value: number | null;
  options: { value: number; label: string | number }[];
  onChange: (change: Partial<Birthdate>) => void;
}

function PartSelect({ name, title, placeholder, className, value, options, onChange }: PartProps) {
  return (
    <div className="form-select-wrapper">
      <select
        className={`form-select ${className}`}
        name={name}
        title={title}
        value={value ?? ''}
        onChange={({ target }) =>
          onChange({ [name]: target.value === '' ? null : Number(target.value) })
        }
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const MONTH_OPTIONS = MONTHS.map((label, index) => ({ value: index + 1, label }));

function toOptions(numbers: number[]) {
  return numbers.map((value) => ({ value, label: value }));
}

interface Props {
  value: Birthdate;
  onChange: (value: Birthdate) => void;
}

export function BirthdateSelect({ value, onChange }: Props) {
  const { dayOfBirth, monthOfBirth, yearOfBirth } = value;
  const change = (part: Partial<Birthdate>) => onChange(normalizeBirthdate({ ...value, ...part }));

  return (
    <div className="form-date">
      <PartSelect
        name="dayOfBirth"
        title="Day of birth"
        placeholder="Day"
        className="day-of-birth"
        value={dayOfBirth}
        options={toOptions(range(1, daysInMonth(monthOfBirth, yearOfBirth)))}
        onChange={change}
      />
      <PartSelect
        name="monthOfBirth"
        title="Month of birth"
        placeholder="Month"
        className="month-of-birth"
        value={monthOfBirth}
        options={MONTH_OPTIONS}
        onChange={change}
      />
      <PartSelect
        name="yearOfBirth"
        title="Year of birth"
        placeholder="Year"
        className="year-of-birth"
        value={yearOfBirth}
        options={toOptions(birthYears())}
        onChange={change}
      />
    </div>
  );
}
