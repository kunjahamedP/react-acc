import clsx from 'clsx';
import { ChangeEvent } from 'react';
import { Input } from './Input';

export function Checkbox({
  id,
  className = '',
  checked,
  children,
  onChange,
  disabled = false,
  ...props
}: {
  id: string;
  className?: string;
  checked: boolean;
  children: React.ReactNode;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  'data-testid'?: string;
}) {
  return (
    <label
      className={clsx(
        'whitespace-nowrap',
        disabled && 'cursor-default',
        !disabled && 'cursor-pointer'
      )}
      htmlFor={id}
      data-testid={`${props['data-testid']}-label`}
    >
      <Input
        id={id}
        className="peer absolute h-0 w-0 opacity-0"
        type="checkbox"
        onChange={onChange}
        checked={checked}
        disabled={disabled}
        onKeyDown={(event: React.KeyboardEvent) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onChange &&
              onChange(event as unknown as ChangeEvent<HTMLInputElement>);
          }
        }}
        {...props}
      />
      <span
        className={clsx(
          'flex items-center',
          'before:mr-1 before:inline-block before:h-5 before:w-5 before:rounded-md before:border',
          checked
            ? 'before:border-black before:bg-black before:bg-[url("/images/check.svg")] before:bg-center before:bg-no-repeat'
            : 'before:border-tertiary',
          !disabled &&
            !checked &&
            'hover:before:bg-[url("/images/check-hover.svg")] hover:before:bg-center hover:before:bg-no-repeat',
          'peer-focus:before:outline-secondary peer-focus:before:outline-2 peer-focus:before:outline-offset-2',
          disabled && 'text-tertiary',
          disabled && 'before:border-disabled before:bg-tertiary',
          className
        )}
      >
        {children}
      </span>
    </label>
  );
}
