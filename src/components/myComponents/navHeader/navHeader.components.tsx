import { useNavBar } from '@/components/ui/navigationBar/navigationBar.contexts';

export default function NavHeader({ children }: { children: React.ReactNode }) {
    const { headerRef } = useNavBar();

    return <header ref={headerRef}></header>;
}
