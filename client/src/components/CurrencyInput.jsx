import { useLayoutEffect, useRef } from 'react';

function getDigitCount(value) {
  return (value.match(/\d/g) || []).length;
}

function getCaretForDigitCount(value, digitCount) {
  if (digitCount <= 0) return 0;
  let seen = 0;

  for (let index = 0; index < value.length; index += 1) {
    if (/\d/.test(value[index])) seen += 1;
    if (seen === digitCount) return index + 1;
  }

  return value.length;
}

function formatDigits(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(digits));
}

export default function CurrencyInput({
  id,
  name,
  value,
  onChange,
  className = '',
  ...inputProps
}) {
  const inputRef = useRef(null);
  const pendingCaretRef = useRef(null);
  const formattedValue = formatDigits(String(value ?? ''));

  useLayoutEffect(() => {
    if (pendingCaretRef.current === null || !inputRef.current) return;
    const caret = getCaretForDigitCount(formattedValue, pendingCaretRef.current);
    inputRef.current.setSelectionRange(caret, caret);
    pendingCaretRef.current = null;
  }, [formattedValue]);

  function updateFromDigits(digits, caretDigitCount) {
    const normalized = digits.replace(/\D/g, '');
    const nextValue = normalized ? Number(normalized) : 0;
    pendingCaretRef.current = caretDigitCount;
    onChange(nextValue);
  }

  function handleChange(event) {
    const { value: nextText, selectionStart } = event.target;
    const digitsBeforeCaret = getDigitCount(nextText.slice(0, selectionStart ?? nextText.length));
    updateFromDigits(nextText, digitsBeforeCaret);
  }

  function handleKeyDown(event) {
    if (event.key !== 'Backspace' || !inputRef.current) return;
    const input = inputRef.current;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;

    if (start !== end || start === 0 || /\d/.test(input.value[start - 1])) return;

    event.preventDefault();
    const digits = input.value.replace(/\D/g, '');
    const digitsBeforeCaret = getDigitCount(input.value.slice(0, start));
    const digitIndex = Math.max(0, digitsBeforeCaret - 1);
    updateFromDigits(
      `${digits.slice(0, digitIndex)}${digits.slice(digitIndex + 1)}`,
      digitIndex
    );
  }

  return (
    <input
      {...inputProps}
      ref={inputRef}
      id={id}
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={formattedValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      className={`w-full rounded-xl border border-cream-dark bg-white px-3.5 py-3 text-sm font-semibold text-navy outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-sapphire focus:ring-2 focus:ring-sapphire/15 ${className}`.trim()}
    />
  );
}
