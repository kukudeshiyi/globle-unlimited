import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../context/ThemeContext';
import Settings from './Settings';

function renderSettings() {
    return render(<ThemeProvider><Settings /></ThemeProvider>);
}

function suggestionsToggle() {
    return screen.getByRole('checkbox', { name: 'Country suggestions' });
}

test('country suggestions start off and save independently of the theme', () => {
    const settings = renderSettings();
    expect(suggestionsToggle()).not.toBeChecked();
    userEvent.click(suggestionsToggle());
    expect(suggestionsToggle()).toBeChecked();
    settings.unmount();

    renderSettings();
    expect(suggestionsToggle()).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Dark theme' })).not.toBeChecked();
    userEvent.click(suggestionsToggle());
    expect(suggestionsToggle()).not.toBeChecked();
});

test('the preference still takes effect when the browser denies storage writes', () => {
    renderSettings();
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Storage denied', 'SecurityError');
    });
    try {
        userEvent.click(suggestionsToggle());
        expect(suggestionsToggle()).toBeChecked();
    } finally {
        setItem.mockRestore();
    }
    userEvent.click(suggestionsToggle());
});

test('only the Country settings offer the two clue palette toggles', () => {
    const { rerender } = render(<ThemeProvider><Settings capitals /></ThemeProvider>);
    expect(screen.getByRole('checkbox', { name: 'Dark theme' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Capital suggestions' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Colour Blind Mode' })).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Rainbow colors' })).not.toBeInTheDocument();

    rerender(<ThemeProvider><Settings /></ThemeProvider>);
    expect(screen.getByRole('checkbox', { name: 'Colour Blind Mode' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Rainbow colors' })).toBeInTheDocument();
});


test.each([true, false])('a Capitals Dark theme toggle preserves Country palettes (storage event received: %s)', receivedEvent => {
    const { rerender } = render(<ThemeProvider><Settings capitals /></ThemeProvider>);
    const externalTheme = { nightMode: false, highContrast: true, prideMode: true };
    const newValue = JSON.stringify(externalTheme);
    act(() => {
        localStorage.setItem('theme', newValue);
        if (receivedEvent) {
            window.dispatchEvent(new StorageEvent('storage', { key: 'theme', storageArea: localStorage, newValue }));
        }
    });
    userEvent.click(screen.getByRole('checkbox', { name: 'Dark theme' }));
    expect(JSON.parse(localStorage.getItem('theme')!)).toEqual({ ...externalTheme, nightMode: true });

    rerender(<ThemeProvider><Settings /></ThemeProvider>);
    expect(screen.getByRole('checkbox', { name: 'Colour Blind Mode' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Rainbow colors' })).toBeChecked();
    for (const name of ['Dark theme', 'Colour Blind Mode', 'Rainbow colors']) {
        userEvent.click(screen.getByRole('checkbox', { name }));
    }
});
