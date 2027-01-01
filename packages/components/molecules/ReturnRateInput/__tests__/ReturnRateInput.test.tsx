// packages/components/molecules/ReturnRateInput/__tests__/ReturnRateInput.test.tsx
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { ReturnRateInput } from '../ReturnRateInput';
import { useFilterStore } from '@albion-type/store/filterStore';
import { system } from '../../../../../theme';

const getStore = () => useFilterStore.getState();

const renderInput = () =>
  render(
    <ChakraProvider value={system}>
      <ReturnRateInput />
    </ChakraProvider>
  );

describe('ReturnRateInput', () => {
  beforeEach(() => {
    getStore().setReturnRate(0.52);
  });

  it('записывает в стор 0.523 при вводе «52,3» (запятая как разделитель)', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '52,3' } });

    expect(getStore().returnRate).toBeCloseTo(0.523, 6);
  });

  it('записывает в стор 0.523 при вводе «52.3» (точка)', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '52.3' } });

    expect(getStore().returnRate).toBeCloseTo(0.523, 6);
  });

  it('ограничивает ввод «150» значением 100 и пишет в стор 1', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '150' } });

    expect(input.value).toBe('100');
    expect(getStore().returnRate).toBe(1);
  });

  it('не записывает в стор недопустимый ввод', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: 'abc' } });

    expect(getStore().returnRate).toBe(0.52);
  });

  it('обновляет стор синхронно, без debounce', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '30' } });

    // При debounce 300 мс значение стора ещё было бы 0.52
    expect(getStore().returnRate).toBe(0.3);
  });

  it('нормализует отображение на blur: «52,3» → «52.3», стор 0.523', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '52,3' } });
    fireEvent.blur(input);

    expect(input.value).toBe('52.3');
    expect(getStore().returnRate).toBeCloseTo(0.523, 6);
  });

  it('отклоняет ввод «-5»: поле и стор не меняются', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '-5' } });

    expect(input.value).toBe('52.0');
    expect(getStore().returnRate).toBe(0.52);
  });

  it('при blur с пустым полем пишет в стор 0 и показывает «0»', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);

    expect(getStore().returnRate).toBe(0);
    expect(input.value).toBe('0.0');
  });

  it('показывает значение стора, когда поле не редактируется', () => {
    renderInput();
    const input = screen.getByPlaceholderText('52.0') as HTMLInputElement;

    expect(input.value).toBe('52.0');

    // Внешнее изменение стора без фокуса в поле
    act(() => {
      getStore().setReturnRate(0.48);
    });
    expect(input.value).toBe('48.0');
  });
});
