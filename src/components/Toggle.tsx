type Props = {
    name: string;
    toggle: boolean;
    setToggle: React.Dispatch<React.SetStateAction<boolean>>;
    on: string;
    off: string;
};
export default function Toggle({ name, toggle, setToggle, on, off }: Props) {
    return <label className="setting-row" htmlFor={name}><span>{toggle ? off : on}</span><input id={name} type="checkbox" checked={toggle} onChange={e => setToggle(e.target.checked)}/></label>;
}
