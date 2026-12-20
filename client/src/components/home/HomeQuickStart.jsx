import React from 'react';
import styled from 'styled-components';
import { ArrowRight, Check, Mic, MonitorUp, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';

const Panel = styled.section`
  width: 100%;
  max-width: 500px;
  padding: clamp(1.5rem, 3vw, 2rem);
  border: 1px solid #dbeafe;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.08);
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #0f172a;
  font-weight: 700;
`;

const BrandIcon = styled.span`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 9px;
  background: #2563eb;
  color: #fff;
`;

const AccessLabel = styled.span`
  color: #475569;
  font-size: 0.75rem;
  font-weight: 650;
  white-space: nowrap;
`;

const Eyebrow = styled.p`
  margin: 0 0 0.5rem;
  color: #2563eb;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const Title = styled.h2`
  margin: 0;
  color: #0f172a;
  font-size: 1.45rem;
  line-height: 1.25;
`;

const Description = styled.p`
  margin: 0.75rem 0 1.25rem;
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.55;
`;

const StartLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 52px;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 650;
  text-decoration: none;
  transition: background-color 0.15s ease;

  &:hover {
    background: #1d4ed8;
  }

  &:focus-visible {
    outline: 2px solid #1d4ed8;
    outline-offset: 3px;
  }
`;

const Note = styled.p`
  margin: 0.75rem 0 1.5rem;
  color: #64748b;
  font-size: 0.8rem;
  line-height: 1.45;
`;

const Capabilities = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem 1rem;
  margin: 0;
  padding: 1rem 0 0;
  border-top: 1px solid #e2e8f0;
  list-style: none;

  @media (max-width: 420px) {
    grid-template-columns: 1fr;
  }
`;

const Capability = styled.li`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  color: #334155;
  font-size: 0.8rem;

  svg {
    flex-shrink: 0;
    color: #2563eb;
  }
`;

export default function HomeQuickStart() {
  const { t } = useTranslation();

  return (
    <Panel aria-labelledby="quick-start-title">
      <PanelHeader>
        <Brand>
          <BrandIcon>
            <Video size={20} aria-hidden="true" />
          </BrandIcon>
          VisioConnect
        </Brand>
        <AccessLabel>{t('homeQuickStart.access', 'ACCÈS INVITÉ')}</AccessLabel>
      </PanelHeader>

      <Eyebrow>{t('homeQuickStart.eyebrow', 'Essayer le produit')}</Eyebrow>
      <Title id="quick-start-title">{t('homeQuickStart.title', 'Ouvrir une salle de test')}</Title>
      <Description>
        {t(
          'homeQuickStart.description',
          'Une salle dédiée est créée au démarrage. Aucun compte n’est nécessaire.'
        )}
      </Description>
      <StartLink to="/demo?join=1">
        {t('homeQuickStart.action', 'Démarrer la démo')}
        <ArrowRight size={18} aria-hidden="true" />
      </StartLink>
      <Note>
        {t('homeQuickStart.note', 'Vous choisirez un pseudo avant d’entrer dans la salle.')}
      </Note>

      <Capabilities aria-label={t('homeQuickStart.capabilities', 'Fonctions disponibles')}>
        <Capability>
          <Mic size={15} aria-hidden="true" />
          {t('homeQuickStart.audio', 'Audio et vidéo')}
        </Capability>
        <Capability>
          <MonitorUp size={15} aria-hidden="true" />
          {t('homeQuickStart.screen', 'Partage d’écran')}
        </Capability>
        <Capability>
          <Check size={15} aria-hidden="true" />
          {t('homeQuickStart.chat', 'Chat intégré')}
        </Capability>
        <Capability>
          <Check size={15} aria-hidden="true" />
          {t('homeQuickStart.whiteboard', 'Tableau blanc')}
        </Capability>
      </Capabilities>
    </Panel>
  );
}
