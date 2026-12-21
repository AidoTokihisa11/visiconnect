import React, { useState } from 'react';
import styled from 'styled-components';
import { ArrowRight, Check, Mic, MonitorUp, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HeaderClean from '../components/HeaderClean';
import FooterClean from '../components/FooterClean';
import SEO from '../components/SEO';
import { useTranslation } from '../hooks/useTranslation';

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  color: #0f172a;
`;

const Main = styled.main`
  flex: 1;
`;

const DemoHero = styled.section`
  padding: 5rem 1.5rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;

  @media (max-width: 640px) {
    padding: 2.5rem 1rem;
  }
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 0.8fr);
  align-items: center;
  gap: 4rem;
  max-width: 1120px;
  margin: 0 auto;

  @media (max-width: 800px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

const Intro = styled.div`
  max-width: 600px;
`;

const Eyebrow = styled.p`
  margin: 0 0 1rem;
  color: #2563eb;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const Title = styled.h1`
  margin: 0;
  font-size: clamp(2.4rem, 5vw, 4rem);
  line-height: 1.05;
  color: #0f172a;
`;

const Description = styled.p`
  max-width: 560px;
  margin: 1.25rem 0 0;
  color: #475569;
  font-size: 1.08rem;
  line-height: 1.65;
`;

const StartCard = styled.div`
  padding: 1.5rem;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.07);
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  color: #0f172a;
  font-weight: 700;
`;

const IconTile = styled.span`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
`;

const CardTitle = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.3;
`;

const CardText = styled.p`
  margin: 0.65rem 0 1.25rem;
  color: #64748b;
  font-size: 0.92rem;
  line-height: 1.55;
`;

const StartButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 50px;
  padding: 0.75rem 1rem;
  border: 0;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font: inherit;
  font-weight: 650;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }

  &:focus-visible {
    outline: 2px solid #1d4ed8;
    outline-offset: 3px;
  }
`;

const FactList = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
  margin: 1.25rem 0 0;
  padding: 1rem 0 0;
  border-top: 1px solid #e2e8f0;
  list-style: none;

  @media (max-width: 420px) {
    grid-template-columns: 1fr;
  }
`;

const Fact = styled.li`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #334155;
  font-size: 0.82rem;

  svg {
    flex-shrink: 0;
    color: #2563eb;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.56);
`;

const Modal = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: min(100%, 420px);
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
`;

const ModalTitle = styled.h2`
  margin: 0;
  color: #0f172a;
  font-size: 1.35rem;
  line-height: 1.25;
`;

const ModalText = styled.p`
  margin: 0;
  color: #64748b;
  font-size: 0.92rem;
  line-height: 1.55;
`;

const NameInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 0.75rem 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #0f172a;
  font: inherit;

  &:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
`;

const ModalButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  white-space: nowrap;
  min-height: 42px;
  padding: 0.6rem 0.9rem;
  border: 1px solid ${(props) => (props.$primary ? '#2563eb' : '#cbd5e1')};
  border-radius: 8px;
  background: ${(props) => (props.$primary ? '#2563eb' : '#fff')};
  color: ${(props) => (props.$primary ? '#fff' : '#334155')};
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export default function DemoEntryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [demoRoomId] = useState(() => `demo-${Math.random().toString(36).slice(2, 9)}`);
  const [showModal, setShowModal] = useState(
    () => new URLSearchParams(window.location.search).get('join') === '1'
  );
  const [guestName, setGuestName] = useState('');

  const handleJoin = () => {
    const name = guestName.trim();
    if (!name) return;
    sessionStorage.setItem('guestDisplayName', name);
    navigate(`/meeting/${demoRoomId}`);
  };

  return (
    <>
      <SEO
        title="Salle de test VisioConnect"
        description="Ouvrez une nouvelle salle de visioconférence avec un pseudo, sans créer de compte."
        path="/demo"
      />
      <Page>
        {showModal && (
          <ModalOverlay onClick={() => setShowModal(false)}>
            <Modal
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <ModalTitle id="demo-modal-title">
                {t('demoEntry.modalTitle', 'Entrer dans la salle de test')}
              </ModalTitle>
              <ModalText>
                {t(
                  'demoEntry.modalText',
                  'Choisissez un pseudo. Une nouvelle salle sera ouverte dans votre navigateur.'
                )}
              </ModalText>
              <NameInput
                autoFocus
                type="text"
                maxLength={40}
                autoComplete="name"
                aria-label={t('demoEntry.nameLabel', 'Votre prénom ou pseudo')}
                placeholder={t('demoEntry.namePlaceholder', 'Votre prénom ou pseudo')}
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && handleJoin()}
              />
              <ModalActions>
                <ModalButton type="button" onClick={() => setShowModal(false)}>
                  {t('demoEntry.cancel', 'Annuler')}
                </ModalButton>
                <ModalButton
                  type="button"
                  $primary
                  onClick={handleJoin}
                  disabled={!guestName.trim()}
                >
                  {t('demoEntry.submit', 'Entrer dans la salle')}
                  <ArrowRight size={16} aria-hidden="true" />
                </ModalButton>
              </ModalActions>
            </Modal>
          </ModalOverlay>
        )}

        <HeaderClean />
        <Main>
          <DemoHero>
            <Layout>
              <Intro>
                <Eyebrow>{t('demoEntry.eyebrow', 'Démo produit')}</Eyebrow>
                <Title>{t('demoEntry.title', 'Testez une salle VisioConnect.')}</Title>
                <Description>
                  {t(
                    'demoEntry.description',
                    'Chaque lancement crée une nouvelle salle. Entrez un pseudo pour la tester dans votre navigateur, sans créer de compte.'
                  )}
                </Description>
              </Intro>

              <StartCard>
                <CardHeader>
                  <IconTile>
                    <Video size={20} aria-hidden="true" />
                  </IconTile>
                  VisioConnect
                </CardHeader>
                <CardTitle>{t('demoEntry.cardTitle', 'Créer une salle de test')}</CardTitle>
                <CardText>
                  {t('demoEntry.cardText', 'Vous choisirez votre pseudo avant d’entrer.')}
                </CardText>
                <StartButton type="button" onClick={() => setShowModal(true)}>
                  {t('demoEntry.action', 'Continuer avec un pseudo')}
                  <ArrowRight size={18} aria-hidden="true" />
                </StartButton>
                <FactList
                  aria-label={t('demoEntry.featuresLabel', 'Fonctions disponibles dans la salle')}
                >
                  <Fact>
                    <Mic size={15} aria-hidden="true" />
                    {t('demoEntry.audio', 'Audio et vidéo')}
                  </Fact>
                  <Fact>
                    <MonitorUp size={15} aria-hidden="true" />
                    {t('demoEntry.screen', 'Partage d’écran')}
                  </Fact>
                  <Fact>
                    <Check size={15} aria-hidden="true" />
                    {t('demoEntry.collaboration', 'Chat et tableau blanc')}
                  </Fact>
                </FactList>
              </StartCard>
            </Layout>
          </DemoHero>
        </Main>
        <FooterClean />
      </Page>
    </>
  );
}
