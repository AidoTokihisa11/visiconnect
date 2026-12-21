import React from 'react';
import styled from 'styled-components';
import { useTranslation } from '../hooks/useTranslation';
import LegalLayout from '../components/LegalLayout';
import CallToAction from '../components/CallToAction';
import { Shield, Lock, Activity, Eye, FileCheck, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';

const Paragraph = styled.p`
  line-height: 1.8;
  margin-bottom: 24px;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  margin-top: 40px;
  margin-bottom: 20px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FeatureCard = styled.div`
  background: hsl(var(--card));
  padding: 24px;
  border-radius: 12px;
  border: 1px solid hsl(var(--border));
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

const FeatureHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  color: hsl(var(--primary));
`;

const FeatureTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: hsl(var(--foreground));
`;

const FeatureText = styled.p`
  font-size: 0.95rem;
  color: hsl(var(--muted-foreground));
  line-height: 1.6;
`;

const BadgeGrid = styled.div`
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  margin-top: 24px;
  margin-bottom: 40px;
`;

const Badge = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: hsl(var(--secondary));
  color: hsl(var(--secondary-foreground));
  padding: 12px 20px;
  border-radius: 8px;
  font-weight: 600;
`;

const SecurityPage = () => {
  const { t } = useTranslation();

  return (
    <LegalLayout title={t('securityPageTitle')} lastUpdated="20 décembre 2026">
      <SEO
        title="Sécurité"
        description="Mesures de sécurité présentes dans VisioConnect : accès aux salles, chiffrement en transit et protections serveur."
        path="/security"
      />
      <Paragraph>
        Cette page décrit les protections visibles dans le code actuel de VisioConnect. Elles
        réduisent certains risques, mais ne constituent ni une certification ni une garantie
        d’absence d’incident.
      </Paragraph>

      <Grid>
        <FeatureCard>
          <FeatureHeader>
            <Lock size={24} />
            <FeatureTitle>Accès aux salles</FeatureTitle>
          </FeatureHeader>
          <FeatureText>
            Le serveur signe les jetons LiveKit à partir de secrets conservés côté serveur. Les
            identifiants de signature ne sont pas fournis au navigateur.
          </FeatureText>
        </FeatureCard>

        <FeatureCard>
          <FeatureHeader>
            <Shield size={24} />
            <FeatureTitle>Chiffrement des médias en transit</FeatureTitle>
          </FeatureHeader>
          <FeatureText>
            Les flux audio et vidéo sont chiffrés pendant leur transport. VisioConnect ne présente
            pas ce mécanisme comme un chiffrement de bout en bout (E2E).
          </FeatureText>
        </FeatureCard>

        <FeatureCard>
          <FeatureHeader>
            <Activity size={24} />
            <FeatureTitle>Protections des routes serveur</FeatureTitle>
          </FeatureHeader>
          <FeatureText>
            Les routes serveur utilisent notamment une validation des entrées, une politique CORS,
            une limitation de débit et des en-têtes HTTP de sécurité.
          </FeatureText>
        </FeatureCard>

        <FeatureCard>
          <FeatureHeader>
            <Eye size={24} />
            <FeatureTitle>Secrets et journaux</FeatureTitle>
          </FeatureHeader>
          <FeatureText>
            Les clés de service restent dans les variables d’environnement côté serveur. Les
            journaux applicatifs sont configurés pour masquer certaines données sensibles.
          </FeatureText>
        </FeatureCard>
      </Grid>

      <SectionTitle>Portée et limites</SectionTitle>
      <Paragraph>
        Aucune certification ISO 27001 ou SOC 2, disponibilité garantie, surveillance 24/7 ou
        programme Bug Bounty n’est publiée ici. Pour les règles de traitement des données, consultez
        la politique de confidentialité et les conditions d’utilisation.
      </Paragraph>

      <BadgeGrid>
        <Badge>
          <CheckCircle2 size={20} />
          Jetons signés côté serveur
        </Badge>
        <Badge>
          <CheckCircle2 size={20} />
          Validation des entrées
        </Badge>
        <Badge>
          <CheckCircle2 size={20} />
          Limitation de débit
        </Badge>
      </BadgeGrid>

      <SectionTitle>Signalement responsable</SectionTitle>
      <Paragraph>
        Si vous repérez un problème de sécurité, contactez le développeur avant toute divulgation
        publique. Indiquez la page concernée, les étapes de reproduction et l’impact observé. Ne
        joignez pas de données personnelles ou de secrets réels.
      </Paragraph>

      <CallToAction
        title="Une question de sécurité ?"
        description="Écrivez au développeur avec les détails nécessaires pour examiner le problème."
        buttonText="Contacter le développeur"
        buttonLink="/contact"
      />
    </LegalLayout>
  );
};

export default SecurityPage;
