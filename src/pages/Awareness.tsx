'use client';
import React, { useEffect, useState } from 'react';
import { Shield, AlertTriangle, Eye, Link, Mail, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

/* ---------------------------
   Data: tips, scams, question pool
   --------------------------- */

const phishingTips = [
  { icon: Link, title: 'Check URLs Carefully', description: 'Hover over links before clicking. Look for misspellings, extra characters, or suspicious domains.', example: 'paypa1.com instead of paypal.com' },
  { icon: Mail, title: 'Verify Sender Email', description: 'Check the full email address, not just the display name. Be wary of emails from public domains (gmail, yahoo) claiming to be from companies.', example: 'support@company-security.com instead of support@company.com' },
  { icon: AlertTriangle, title: 'Urgency Red Flag', description: 'Phishing attempts often create false urgency. Legitimate companies rarely require immediate action.', example: '"Your account will be suspended in 24 hours!"' },
  { icon: Shield, title: 'Never Share Sensitive Info', description: 'Banks and legitimate services will never ask for your password, PIN, or OTP via email or SMS.', example: 'No legitimate company will ask for your PIN via text' }
];

const commonScams = [
  { type: 'M-Pesa Scams', warning: 'Fake M-Pesa messages claiming account issues', protection: 'Safaricom will never ask for your PIN. Always verify through official channels.' },
  { type: 'Bank Phishing', warning: 'Emails mimicking KCB, Equity, or other banks', protection: 'Access your bank account directly through the official app, not email links.' },
  { type: 'Social Media', warning: 'Fake investment opportunities on WhatsApp/Facebook', protection: 'Verify investment opportunities through licensed financial institutions.' },
  { type: 'Prize/Lottery Scams', warning: 'Messages about winning prizes you never entered', protection: 'Legitimate prizes don\'t require advance payment or personal information.' }
];

const questionBank: { q: string; a: string }[] = [
  { q: 'What is a common sign of a phishing email?', a: 'Urgent or threatening language.' },
  { q: 'Should you click on links from unknown senders?', a: 'No, always hover and verify before clicking.' },
  { q: 'Who should you contact if you suspect a phishing attempt at work?', a: 'Your IT or cybersecurity team.' },
  { q: 'Can phishing emails contain attachments?', a: 'Yes, often they carry malware in attachments.' },
  { q: 'Is HTTPS a guarantee that a site is safe?', a: 'No, attackers can also use HTTPS on fake sites.' },
  { q: 'What should you do if you accidentally click a phishing link?', a: 'Disconnect, change your passwords, and report it immediately.' },
  { q: 'What is spear phishing?', a: 'A targeted phishing attack aimed at specific individuals or organizations.' },
  { q: 'Should you ever share OTPs received by SMS?', a: 'No, OTPs are private and should never be shared.' },
  { q: 'Why do phishing emails often have spelling mistakes?', a: 'To bypass spam filters and target less cautious users.' },
  { q: 'What is the safest way to access your bank account?', a: 'Use the official app or manually type the official URL.' },
  { q: 'What is smishing?', a: 'Phishing attempts sent via SMS messages.' },
  { q: 'Why do scammers impersonate trusted brands?', a: 'To make the email look legitimate and trick victims.' }
];

/* ---------------------------
   Helper: seeded RNG + shuffle
   --------------------------- */

// deterministic PRNG (mulberry32) for consistent daily selection
function mulberry32(seed: number) {
  return function() {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], rndFn: () => number) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rndFn() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------------------------
   Component
   --------------------------- */

export default function Awareness() {
  const [dailyQuestions, setDailyQuestions] = useState<{ q: string; a: string; options: string[] }[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);

  // Build daily questions and options
  useEffect(() => {
    // Seed from date so it changes every day deterministically
    const today = new Date();
    const seedStr = today.toISOString().slice(0, 10); // YYYY-MM-DD
    // Convert seedStr to number
    let seedNum = 0;
    for (let i = 0; i < seedStr.length; i++) seedNum = (seedNum * 31 + seedStr.charCodeAt(i)) >>> 0;
    const rnd = mulberry32(seedNum);

    // Shuffle questionBank deterministically, take first 10
    const shuffledQuestions = seededShuffle(questionBank, rnd).slice(0, 10);

    // Prepare a pool of answers to use as distractors
    const allAnswers = questionBank.map(q => q.a);

    // For each selected question, pick 3 other answers as distractors (or generate fallback distractors)
    const withOptions = shuffledQuestions.map((item, idx) => {
      // Create list of possible distractors excluding the correct answer
      const otherAnswers = allAnswers.filter(ans => ans !== item.a);
      // Shuffle otherAnswers with a per-question deterministic seed for variety
      const perQuestionRnd = mulberry32(seedNum + idx + 1);
      const shuffledDistractors = seededShuffle(otherAnswers, perQuestionRnd).slice(0, 3);

      // If for some reason we don't have enough distractors, add generic plausible distractors
      const fallbackDistractors = [
        'Check with IT before acting.',
        'This is always safe to click.',
        'Only click if in a web browser.',
        'Always trust emails from public domains.'
      ];
      const chosenDistractors = [...shuffledDistractors];
      let fallbackIndex = 0;
      while (chosenDistractors.length < 3) {
        const candidate = fallbackDistractors[fallbackIndex++] ?? `Option ${chosenDistractors.length + 1}`;
        if (!chosenDistractors.includes(candidate) && candidate !== item.a) chosenDistractors.push(candidate);
      }

      // Build and shuffle the 4 options (seeded)
      const opts = seededShuffle([item.a, ...chosenDistractors], perQuestionRnd);

      return { q: item.q, a: item.a, options: opts };
    });

    setDailyQuestions(withOptions);
    // reset state
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowFeedback(false);
    setScore(0);
  }, []); // runs once client-side on mount

  if (dailyQuestions.length === 0) {
    // fallback UI while questions are being prepared
    return (
      <div className="max-w-4xl mx-auto py-8">
        <p>Loading quiz...</p>
      </div>
    );
  }

  const current = dailyQuestions[currentIndex];

  const handleSelect = (option: string) => {
    if (showFeedback) return; // already answered
    setSelectedOption(option);
    setShowFeedback(true);
    if (option === current.a) setScore(prev => prev + 1);
  };

  const handleNext = () => {
    // if answer hasn't been revealed yet, reveal it (allow user to confirm)
    if (!showFeedback) {
      setShowFeedback(true);
      return;
    }

    // move to next
    const nextIndex = currentIndex + 1;
    if (nextIndex >= dailyQuestions.length) {
      // quiz finished - show final feedback (we'll restart)
      // keep index at end so the final screen can display
      setCurrentIndex(dailyQuestions.length); // sentinel value to indicate finished
    } else {
      setCurrentIndex(nextIndex);
      setSelectedOption(null);
      setShowFeedback(false);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowFeedback(false);
    setScore(0);
  };

  const isFinished = currentIndex >= dailyQuestions.length;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in py-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Eye className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold text-foreground">Phishing Awareness</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Test your awareness with a short daily quiz — 10 questions, immediate feedback.
        </p>
      </div>

      {/* Quiz Card */}
      <Card className="border-primary">
        <CardHeader>
          <CardTitle>Daily Phishing Awareness Quiz</CardTitle>
          <CardDescription>New set of questions every day — answers are shown immediately.</CardDescription>
        </CardHeader>

        <CardContent>
          {!isFinished ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">Question {currentIndex + 1} / {dailyQuestions.length}</div>
                <div className="text-sm">Score: <span className="font-semibold">{score}</span></div>
              </div>

              <h2 className="text-lg font-medium">{current.q}</h2>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {current.options.map((opt, idx) => {
                  const chosen = selectedOption === opt;
                  const correct = opt === current.a;
                  // styling: neutral -> chosen wrong -> chosen correct -> show correct when answered
                  let className = 'border rounded p-3 hover:shadow cursor-pointer';
                  if (showFeedback) {
                    if (chosen && correct) className += ' border-green-600 bg-green-50';
                    else if (chosen && !correct) className += ' border-red-600 bg-red-50 opacity-90';
                    else if (!chosen && correct) className += ' border-green-300 bg-green-25';
                    else className += ' opacity-60';
                  } else if (chosen) {
                    className += ' ring-1 ring-primary/50';
                  }

                  return (
                    <button
                      key={idx}
                      className={className}
                      onClick={() => handleSelect(opt)}
                      disabled={showFeedback}
                    >
                      <div className="text-sm text-left">{opt}</div>
                    </button>
                  );
                })}
              </div>

              {showFeedback && (
                <div className="pt-2">
                  {selectedOption === current.a ? (
                    <div className="text-sm text-green-700 font-semibold">✅ Correct — {current.a}</div>
                  ) : (
                    <div className="text-sm text-red-700 font-semibold">❌ Wrong — correct answer: {current.a}</div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-3 pt-4">
                <Button onClick={handleNext}>
                  {!showFeedback ? 'Show Answer' : (currentIndex === dailyQuestions.length - 1 ? 'Finish Quiz' : 'Next Question')}
                </Button>
                <Button variant="ghost" onClick={handleRestart}>Restart Quiz</Button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <h3 className="text-xl font-semibold">Quiz complete</h3>
              <p className="text-lg">Your score: <span className="font-bold">{score} / {dailyQuestions.length}</span></p>
              <div className="text-sm text-muted-foreground">
                Come back tomorrow for a fresh set of questions (questions change daily).
              </div>
              <div className="pt-4">
                <Button onClick={handleRestart}>Try Again</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Key Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {phishingTips.map((tip, index) => {
          const Icon = tip.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{tip.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{tip.description}</p>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs font-mono text-destructive">❌ Example: {tip.example}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Common Scams */}
      <Card>
        <CardHeader>
          <CardTitle>Common Scams in Kenya</CardTitle>
          <CardDescription>Be aware of these prevalent phishing tactics targeting Kenyans</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {commonScams.map((scam, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    <span className="font-semibold">{scam.type}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pt-3">
                  <div>
                    <p className="text-sm font-medium text-destructive mb-1">⚠️ Warning Sign:</p>
                    <p className="text-sm text-muted-foreground">{scam.warning}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-success mb-1">✓ Protection:</p>
                    <p className="text-sm text-muted-foreground">{scam.protection}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Quick Reference */}
      <Card className="card-gradient text-white">
        <CardHeader>
          <CardTitle>Quick Reference: Red Flags</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Urgent or threatening language',
              'Requests for personal information',
              'Poor grammar or spelling',
              'Suspicious sender addresses',
              'Too good to be true offers',
              'Unexpected attachments',
              'Pressure to act immediately',
              'Mismatched URLs'
            ].map((flag, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                <span className="text-sm">{flag}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
