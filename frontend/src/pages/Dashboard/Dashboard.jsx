import './Dashboard.css';
import Card from '../../components/Card/Card';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { getCards } from '../../services/cardService';
import { getLabel } from '../../services/labelService';
import { getChannelTypeFromDescription } from '../../constants/channelProfiles';

function getCardUrl(card) {
    const description = card.description?.trim().toLocaleLowerCase();
    const channelType = getChannelTypeFromDescription(card.description || '');

    if (channelType) {
        return `/${channelType}/lista`;
    }

    if (description === 'sistemas' || description === 'systems') {
        return '/erp';
    }

    if (description === 'gestor' || description === 'manager') {
        return '/gestor';
    }

    return card.url || '/';
}

function Dashboard() {
    const { t } = useTranslation("dashboard");
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function loadLabel() {
            try {
                const data = await getLabel();
            } catch (error) {
                console.error(error);
            }
        }

        loadLabel();
    }, []);

    useEffect(() => {
        async function loadCards() {
            try {
                const data = await getCards();
                setCards(data.cards);
            } catch (error) {
                console.error("Erro ao carregar módulos:", error);
                setError("Não foi possível carregar os módulos.");
            } finally {
                setLoading(false);
            }
        }

        loadCards();
    }, []);

    if (loading) {
        return <p>Carregando módulos...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <>
            <div className="cards">
                {cards.map((card) => (
                    <Card
                        key={card.id}
                        title={card.description}
                        icon={
                            <i className={`bx ${card.icon || 'bx-grid-alt'}`}></i>
                        }
                        button1={{
                            label: t("list"),
                            url: getCardUrl(card)
                        }}
                    />
                ))}
        








                {/* <Card
                    title={t("general")}
                    icon={<i className='bx bx-line-chart'></i>}
                    button1={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("systems")}
                    icon={<i className='bx bx-notepad'></i>}
                    button1={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("reseller")}
                    icon={<i className='bx bx-dollar'></i>}
                    button1={{
                        label: t("manage"),
                        url:"/"
                    }}
                    button2={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("partner")}
                    icon={<i className='bx bx-user'></i>}
                    button1={{
                        label: t("manage"),
                        url:"/"
                    }}
                    button2={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("integrator")}
                    icon={<i className='bx bx-link' ></i>}
                    button1={{
                        label: t("manage"),
                        url:"/"
                    }}
                    button2={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("accountant")}
                    icon={<i className='bx bx-coin' ></i>}
                    button1={{
                        label: t("manage"),
                        url:"/"
                    }}
                    button2={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("consultant")}
                    icon={<i className='bx bx-message-rounded'></i>}
                    button1={{
                        label: t("manage"),
                        url:"/"
                    }}
                    button2={{
                        label: t("list"),
                        url:"/"
                    }}
                />

                <Card
                    title={t("support")}
                    icon={<i className='bx bx-headphone' ></i>}
                    button1={{
                        label: t("manage"),
                        url:"/"
                    }}
                    button2={{
                        label: t("list"),
                        url:"/"
                    }}
                /> */}
            </div>
        </>
    );
}


export default Dashboard;