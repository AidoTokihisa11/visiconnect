import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import HeaderClean from '../components/HeaderClean';
import FooterClean from '../components/FooterClean';
import { useTranslation } from '../hooks/useTranslation';
import SEO from '../components/SEO';

const COLORS = {
  primary: 'hsl(var(--primary))',
  primaryHover: 'hsl(var(--primary))',
  secondary: 'hsl(var(--secondary))',
  dark: 'hsl(var(--foreground))',
  text: 'hsl(var(--foreground))',
  lightText: 'hsl(var(--muted-foreground))',
  background: 'hsl(var(--background))',
  white: 'hsl(var(--card))',
  border: 'hsl(var(--border))',
  success: '#16a34a',
};

const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${COLORS.background};
  color: ${COLORS.text};
  display: flex;
  flex-direction: column;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
`;

const MainContent = styled.main`
  flex: 1;
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const HeroSection = styled.section`
  text-align: center;
  margin-bottom: 50px;
  width: 100%;
  max-width: 800px;
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 800;
  color: ${COLORS.dark};
  margin-bottom: 20px;

  span {
    color: ${COLORS.primary};
  }
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  color: ${COLORS.lightText};
  margin-bottom: 40px;
`;

const SearchContainer = styled.div`
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 16px 24px;
  padding-right: 50px;
  border-radius: 50px;
  border: 1px solid ${COLORS.border};
  font-size: 1.1rem;
  outline: none;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  background-color: ${COLORS.white};
  color: ${COLORS.text};
  transition:
    all 0.2s ease,
    background-color 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;

  &:focus {
    border-color: ${COLORS.primary};
    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  color: ${COLORS.lightText};
`;

const CategoriesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 30px;
  width: 100%;
  max-width: 1000px;
  margin-top: 60px;
  margin-bottom: 80px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FAQList = styled.div`
  width: 100%;
  max-width: 900px;
  margin: 0 auto 4rem;
`;

const FAQCategory = styled.section`
  margin-bottom: 2rem;
  scroll-margin-top: 100px;
`;

const FAQHeading = styled.h2`
  margin: 0 0 0.75rem;
  color: ${COLORS.dark};
  font-size: 1.35rem;
`;

const FAQItem = styled.details`
  padding: 1rem 1.1rem;
  border-bottom: 1px solid ${COLORS.border};
  background: ${COLORS.white};

  &:first-of-type {
    border-top: 1px solid ${COLORS.border};
  }

  &[open] summary {
    color: #2563eb;
  }
`;

const FAQQuestion = styled.summary`
  color: ${COLORS.dark};
  font-weight: 650;
  cursor: pointer;
`;

const FAQAnswer = styled.p`
  margin: 0.8rem 0 0;
  color: ${COLORS.lightText};
  line-height: 1.65;

  a {
    color: #2563eb;
    font-weight: 600;
  }
`;

const NoResults = styled.p`
  padding: 1.25rem;
  border: 1px solid ${COLORS.border};
  border-radius: 8px;
  color: ${COLORS.lightText};
`;

const CategoryCard = styled.a`
  background-color: ${COLORS.white};
  padding: 30px;
  border-radius: 16px;
  border: 1px solid ${COLORS.border};
  text-decoration: none;
  transition:
    all 0.2s ease,
    background-color 0.3s ease,
    border-color 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 15px;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
    border-color: ${COLORS.primary};
  }
`;

const IconBox = styled.div`
  width: 48px;
  height: 48px;
  background-color: ${(props) => props.bgColor || '#eff6ff'};
  color: ${(props) => props.color || COLORS.primary};
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
`;

const CategoryTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${COLORS.dark};
  margin: 0;
`;

const CategoryDesc = styled.p`
  color: ${COLORS.lightText};
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 0;
`;

const ContactSection = styled.div`
  background-color: ${COLORS.white};
  width: 100%;
  max-width: 800px;
  padding: 40px;
  border-radius: 20px;
  border: 1px solid ${COLORS.border};
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease;
`;

const ContactTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: ${COLORS.dark};
`;

const ContactText = styled.p`
  color: ${COLORS.lightText};
  max-width: 500px;
  margin-bottom: 10px;
`;

const ContactButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  background-color: ${COLORS.dark};
  color: ${COLORS.white};
  padding: 14px 28px;
  border-radius: 8px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: #1e293b;
  }
`;

const SupportPageNew = () => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const topics = [
    {
      id: 'getting-started',
      title: t('support.categories.0.title'),
      questions: [
        {
          question: t('support.faq.startRoom.question', 'Comment lancer une salle de test ?'),
          answer: t(
            'support.faq.startRoom.answer',
            'Ouvrez la page Démo, choisissez « Continuer avec un pseudo », puis entrez un nom. Une nouvelle salle est créée dans votre navigateur.'
          ),
        },
        {
          question: t('support.faq.guestAccount.question', 'Un invité doit-il créer un compte ?'),
          answer: t(
            'support.faq.guestAccount.answer',
            'Non pour la salle de test : un pseudo suffit. La gestion du compte et de l’abonnement demande une connexion.'
          ),
        },
      ],
    },
    {
      id: 'troubleshooting',
      title: t('support.categories.1.title'),
      questions: [
        {
          question: t('support.faq.permissions.question', 'La caméra ou le micro est bloqué.'),
          answer: t(
            'support.faq.permissions.answer',
            'Dans les permissions du site de votre navigateur, autorisez la caméra et le micro, puis rechargez la salle. Si plusieurs appareils sont disponibles, choisissez-les dans les réglages de la réunion.'
          ),
        },
        {
          question: t('support.faq.screenShare.question', 'Le partage d’écran ne démarre pas.'),
          answer: t(
            'support.faq.screenShare.answer',
            'Lancez le partage depuis les contrôles de la réunion et sélectionnez une fenêtre, un onglet ou l’écran entier dans la boîte de dialogue du navigateur. Vérifiez que cette boîte n’est pas masquée derrière une autre fenêtre.'
          ),
        },
      ],
    },
    {
      id: 'account',
      title: t('support.categories.2.title'),
      questions: [
        {
          question: t('support.faq.password.question', 'Comment réinitialiser mon mot de passe ?'),
          answer: t(
            'support.faq.password.answer',
            'Depuis la connexion, utilisez « Mot de passe oublié » et suivez le lien reçu par e-mail. Vous pouvez aussi ouvrir directement la page de récupération.'
          ),
          link: '/forgot-password',
          linkLabel: t('support.faq.password.link', 'Réinitialiser le mot de passe'),
        },
        {
          question: t('support.faq.profile.question', 'Où gérer mon compte ?'),
          answer: t(
            'support.faq.profile.answer',
            'Connectez-vous puis ouvrez votre espace de compte pour consulter le profil et les paramètres disponibles.'
          ),
          link: '/account',
          linkLabel: t('support.faq.profile.link', 'Ouvrir mon compte'),
        },
      ],
    },
    {
      id: 'billing',
      title: t('support.categories.3.title'),
      questions: [
        {
          question: t(
            'support.faq.starter.question',
            'Quelles sont les limites de l’offre Starter ?'
          ),
          answer: t(
            'support.faq.starter.answer',
            'L’offre Starter comprend jusqu’à 3 participants et 45 minutes par réunion. Les détails des autres offres sont indiqués sur la page Tarifs.'
          ),
          link: '/pricing',
          linkLabel: t('support.faq.starter.link', 'Comparer les offres'),
        },
        {
          question: t('support.faq.billing.question', 'Où consulter mon abonnement ?'),
          answer: t(
            'support.faq.billing.answer',
            'Connectez-vous puis consultez la section facturation de votre compte. Pour une question sur un paiement, écrivez-nous en précisant l’adresse e-mail du compte et la date concernée.'
          ),
          link: '/account',
          linkLabel: t('support.faq.billing.link', 'Ouvrir mon compte'),
        },
      ],
    },
  ];

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleTopics = topics
    .map((topic) => ({
      ...topic,
      questions: topic.questions.filter((item) =>
        `${topic.title} ${item.question} ${item.answer}`
          .toLocaleLowerCase()
          .includes(normalizedQuery)
      ),
    }))
    .filter((topic) => topic.questions.length > 0);

  return (
    <>
      <SEO title="Support" description="Centre d’aide et support VisioConnect." path="/support" />
      <PageContainer>
        <HeaderClean />
        <MainContent>
          <HeroSection>
            <Title>{t('support.hero.title')}</Title>
            <Subtitle>{t('support.hero.subtitle')}</Subtitle>
            <SearchContainer>
              <SearchInput
                aria-label={t('support.search', 'Rechercher dans les réponses')}
                placeholder={t('support.search')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <SearchIcon>🔍</SearchIcon>
            </SearchContainer>
          </HeroSection>

          <CategoriesGrid>
            <CategoryCard href="#getting-started">
              <IconBox bgColor="#eff6ff" color="#2563eb">
                🚀
              </IconBox>
              <CategoryTitle>{t('support.categories.0.title')}</CategoryTitle>
              <CategoryDesc>{t('support.categories.0.desc')}</CategoryDesc>
            </CategoryCard>

            <CategoryCard href="#troubleshooting">
              <IconBox bgColor="#fef2f2" color="#dc2626">
                🛠️
              </IconBox>
              <CategoryTitle>{t('support.categories.1.title')}</CategoryTitle>
              <CategoryDesc>{t('support.categories.1.desc')}</CategoryDesc>
            </CategoryCard>

            <CategoryCard href="#account">
              <IconBox bgColor="#f0fdf4" color="#16a34a">
                👤
              </IconBox>
              <CategoryTitle>{t('support.categories.2.title')}</CategoryTitle>
              <CategoryDesc>{t('support.categories.2.desc')}</CategoryDesc>
            </CategoryCard>

            <CategoryCard href="#billing">
              <IconBox bgColor="#fff7ed" color="#ea580c">
                💳
              </IconBox>
              <CategoryTitle>{t('support.categories.3.title')}</CategoryTitle>
              <CategoryDesc>{t('support.categories.3.desc')}</CategoryDesc>
            </CategoryCard>
          </CategoriesGrid>

          <FAQList aria-live="polite">
            {visibleTopics.length > 0 ? (
              visibleTopics.map((topic) => (
                <FAQCategory id={topic.id} key={topic.id}>
                  <FAQHeading>{topic.title}</FAQHeading>
                  {topic.questions.map((item) => (
                    <FAQItem key={item.question}>
                      <FAQQuestion>{item.question}</FAQQuestion>
                      <FAQAnswer>
                        {item.answer}
                        {item.link && (
                          <>
                            {' '}
                            <Link to={item.link}>{item.linkLabel}</Link>
                          </>
                        )}
                      </FAQAnswer>
                    </FAQItem>
                  ))}
                </FAQCategory>
              ))
            ) : (
              <NoResults>
                {t(
                  'support.noResults',
                  'Aucune réponse ne correspond. Contactez-moi et décrivez votre problème.'
                )}
              </NoResults>
            )}
          </FAQList>

          <ContactSection>
            <ContactTitle>{t('support.cta.title')}</ContactTitle>
            <ContactText>{t('support.cta.description')}</ContactText>
            <ContactButton to="/contact">{t('support.cta.button')}</ContactButton>
          </ContactSection>
        </MainContent>
        <FooterClean />
      </PageContainer>
    </>
  );
};

export default SupportPageNew;
