import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sprout,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BOX_GOODIES,
  GIFT_BOXES,
  GREETING_CARDS,
} from '../data/catalog';
import {
  BoxGoodie,
  CustomHamperDetails,
  GiftBoxOption,
  GoodieCategory,
  GreetingCardOption,
} from '../types/store';
import { FluteLeafLogo, SafeImage, formatINR } from './BrandMark';

interface BoxBuilderProps {
  onAddCustomHamper: (details: CustomHamperDetails, totalPrice: number) => void;
}

const GOODIE_CATEGORIES: GoodieCategory[] = [
  'All',
  'Gourmet & Tea',
  'Home & Decor',
  'Desk & Lifestyle',
  'Bath & Aroma',
];

const CORPORATE_SLEEVE_FEE = 120;

export function BoxBuilder({ onAddCustomHamper }: BoxBuilderProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedBox, setSelectedBox] = useState<GiftBoxOption>(GIFT_BOXES[0]);
  const [selectedGoodies, setSelectedGoodies] = useState<Record<string, number>>({
    'goodie-darjeeling-tea': 1,
    'goodie-lavender-candle': 1,
  });
  const [goodieFilter, setGoodieFilter] = useState<GoodieCategory>('All');
  const [selectedCard, setSelectedCard] = useState<GreetingCardOption>(GREETING_CARDS[0]);
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState(
    'Wishing you warmth, joy, and memorable moments ahead. Handpicked just for you.'
  );
  const [corporateBranding, setCorporateBranding] = useState(false);
  const [corporateLogoName, setCorporateLogoName] = useState<string>('');
  const [corporateLogoPreview, setCorporateLogoPreview] = useState<string>('');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const goodieEntries = useMemo(() => {
    return Object.entries(selectedGoodies)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => {
        const goodie = BOX_GOODIES.find((g) => g.id === id);
        return goodie ? { goodie, quantity } : null;
      })
      .filter((item): item is { goodie: BoxGoodie; quantity: number } => item !== null);
  }, [selectedGoodies]);

  const totalItemCount = useMemo(
    () => goodieEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [goodieEntries]
  );

  const isBoxFull = totalItemCount >= selectedBox.capacity;
  const capacityPercent = Math.min(100, Math.round((totalItemCount / selectedBox.capacity) * 100));

  const filteredGoodies = useMemo(() => {
    if (goodieFilter === 'All') return BOX_GOODIES;
    return BOX_GOODIES.filter((g) => g.category === goodieFilter);
  }, [goodieFilter]);

  const totalPrice = useMemo(() => {
    const goodiesSum = goodieEntries.reduce(
      (sum, entry) => sum + entry.goodie.price * entry.quantity,
      0
    );
    const corporateFee = corporateBranding ? CORPORATE_SLEEVE_FEE : 0;
    return selectedBox.price + goodiesSum + selectedCard.price + corporateFee;
  }, [selectedBox, goodieEntries, selectedCard, corporateBranding]);

  const handleSelectBox = (box: GiftBoxOption) => {
    setSelectedBox(box);
    setFeedbackNotice(null);
    if (totalItemCount > box.capacity) {
      let remaining = box.capacity;
      const trimmed: Record<string, number> = {};
      for (const entry of goodieEntries) {
        if (remaining <= 0) break;
        const keep = Math.min(entry.quantity, remaining);
        trimmed[entry.goodie.id] = keep;
        remaining -= keep;
      }
      setSelectedGoodies(trimmed);
      setFeedbackNotice(
        `Adjusted items to fit the ${box.name} (${box.capacity}-item capacity).`
      );
    }
  };

  const handleAddGoodie = (goodieId: string) => {
    if (totalItemCount >= selectedBox.capacity) {
      setFeedbackNotice(
        `Your ${selectedBox.name} holds ${selectedBox.capacity} items. Upgrade your box or remove an item to add more.`
      );
      return;
    }
    setFeedbackNotice(null);
    setSelectedGoodies((prev) => ({
      ...prev,
      [goodieId]: (prev[goodieId] || 0) + 1,
    }));
  };

  const handleDecrementGoodie = (goodieId: string) => {
    setFeedbackNotice(null);
    setSelectedGoodies((prev) => {
      const nextQty = (prev[goodieId] || 0) - 1;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[goodieId];
        return copy;
      }
      return { ...prev, [goodieId]: nextQty };
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCorporateLogoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCorporateLogoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearLogo = () => {
    setCorporateLogoName('');
    setCorporateLogoPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    setStep(1);
    setSelectedBox(GIFT_BOXES[0]);
    setSelectedGoodies({});
    setSelectedCard(GREETING_CARDS[0]);
    setRecipientName('');
    setSenderName('');
    setMessage('');
    setCorporateBranding(false);
    handleClearLogo();
    setFeedbackNotice(null);
  };

  const handleSubmitHamper = () => {
    if (goodieEntries.length === 0) {
      setStep(2);
      setFeedbackNotice('Pick at least one gift item before adding your custom box to the bag.');
      return;
    }

    const details: CustomHamperDetails = {
      box: selectedBox,
      goodies: goodieEntries,
      card: selectedCard,
      recipientName: recipientName.trim() || 'Dear Friend',
      senderName: senderName.trim() || 'With Warmth',
      message: message.trim() || 'Thoughtfully curated and crafted to delight.',
      corporateBranding,
      corporateLogoName: corporateBranding ? corporateLogoName : undefined,
      corporateLogoPreview: corporateBranding ? corporateLogoPreview : undefined,
    };

    onAddCustomHamper(details, totalPrice);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2400);
  };

  return (
    <section
      id="build-your-box"
      className="py-16 lg:py-24 bg-[#F2EFE7] border-b border-[#E4DFD3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#C86D51] mb-2">
              Bespoke Gifting Studio
              <span className="mx-2 text-[#2B2B2B]/30" aria-hidden="true">·</span>
              3 Simple Steps
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E3A5F] tracking-tight text-balance">
              Build Your Own Gift Box
            </h2>
            <p className="text-sm sm:text-base text-[#5E5B55] mt-2.5 leading-relaxed">
              Pick a keepsake presentation box, curate artisanal treats and desk luxuries, and add a bespoke card or company logo sleeve.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start md:self-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5B55] hover:text-[#1E3A5F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Box
          </button>
        </div>

        {/* Interactive 3-Step Navigation Bar */}
        <div
          role="tablist"
          aria-label="Custom box steps"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8"
        >
          {[
            { num: 1 as const, label: '01. Choose Keepsake Box', sub: selectedBox.name },
            {
              num: 2 as const,
              label: '02. Pick Your Gifts',
              sub: `${totalItemCount} of ${selectedBox.capacity} slots filled`,
            },
            { num: 3 as const, label: '03. Add a Personal Touch', sub: selectedCard.name },
          ].map((tab) => {
            const active = step === tab.num;
            return (
              <button
                key={tab.num}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(tab.num)}
                className={`text-left px-5 py-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] border-[#1E3A5F] shadow-sm'
                    : 'bg-[#F9F7F2] border-[#E4DFD3] hover:border-[#1E3A5F]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      active ? 'text-[#1E3A5F]' : 'text-[#2B2B2B]'
                    }`}
                  >
                    {tab.label}
                  </span>
                  {step > tab.num && (
                    <span className="text-xs font-medium text-[#5F7A61] inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Done
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#5E5B55] mt-1 truncate tabular-nums">
                  {tab.sub}
                </p>
              </button>
            );
          })}
        </div>

        {/* Inline Feedback Notice */}
        {feedbackNotice && (
          <div
            role="status"
            className="mb-6 px-4 py-3 rounded-lg bg-[#FFFFFF] border border-[#C86D51]/50 text-sm text-[#2B2B2B] flex items-center justify-between gap-4"
          >
            <span>{feedbackNotice}</span>
            <button
              type="button"
              onClick={() => setFeedbackNotice(null)}
              aria-label="Dismiss notice"
              className="text-[#5E5B55] hover:text-[#2B2B2B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main 12-Col Configurator Workspace + Sticky Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Active Step Panel */}
          <div className="lg:col-span-8">
            {/* STEP 1: Choose Keepsake Box */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {GIFT_BOXES.map((box) => {
                    const isSelected = selectedBox.id === box.id;
                    return (
                      <button
                        key={box.id}
                        type="button"
                        onClick={() => handleSelectBox(box)}
                        className={`group text-left rounded-xl overflow-hidden bg-[#FFFFFF] border transition-all duration-200 cursor-pointer flex flex-col ${
                          isSelected
                            ? 'border-[#1E3A5F] ring-1 ring-[#1E3A5F]'
                            : 'border-[#E4DFD3] hover:border-[#1E3A5F]/50 hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3] relative">
                          <SafeImage
                            src={box.image}
                            alt={box.name}
                            className={`w-full h-full object-cover ${box.imagePosition || 'object-center'} transition-transform duration-300 group-hover:scale-[1.03]`}
                            fallbackTitle={box.name}
                          />
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#5E5B55] mb-1.5">
                              <span className="tabular-nums">
                                Holds up to {box.capacity} items
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{box.dimensions}</span>
                            </div>

                            <h3 className="font-serif text-lg font-semibold text-[#2B2B2B]">
                              {box.name}
                            </h3>

                            <p className="text-xs text-[#5E5B55] mt-2 leading-relaxed">
                              {box.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-4 border-t border-[#EFECE3] flex items-center justify-between">
                            <span className="text-base font-semibold text-[#1E3A5F] tabular-nums">
                              {formatINR(box.price)}
                            </span>
                            <span
                              className={`text-xs font-medium inline-flex items-center gap-1 ${
                                isSelected ? 'text-[#5F7A61]' : 'text-[#1E3A5F]'
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  Selected
                                </>
                              ) : (
                                'Select box'
                              )}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Continue to Pick Gifts
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Pick Your Gifts */}
            {step === 2 && (
              <div className="space-y-6">
                {/* Category Filter Control */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F9F7F2] border border-[#E4DFD3] rounded-lg">
                    {GOODIE_CATEGORIES.map((cat) => {
                      const active = goodieFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setGoodieFilter(cat)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1E3A5F] text-[#F9F7F2]'
                              : 'text-[#5E5B55] hover:text-[#1E3A5F]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs text-[#5E5B55] tabular-nums">
                    {selectedBox.capacity - totalItemCount > 0
                      ? `${selectedBox.capacity - totalItemCount} slot${
                          selectedBox.capacity - totalItemCount === 1 ? '' : 's'
                        } remaining`
                      : 'Box capacity reached'}
                  </p>
                </div>

                {/* Goodies Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {filteredGoodies.map((goodie) => {
                    const qty = selectedGoodies[goodie.id] || 0;
                    return (
                      <div
                        key={goodie.id}
                        className={`rounded-xl overflow-hidden bg-[#FFFFFF] border transition-all duration-200 flex flex-col ${
                          qty > 0 ? 'border-[#1E3A5F]' : 'border-[#E4DFD3]'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3]">
                          <SafeImage
                            src={goodie.image}
                            alt={goodie.name}
                            className={`w-full h-full object-cover ${goodie.imagePosition || 'object-center'}`}
                            fallbackTitle={goodie.name}
                          />
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#C86D51] font-medium">
                              <span>{goodie.craftTag}</span>
                              <span className="text-[#2B2B2B]/30" aria-hidden="true">·</span>
                              <span className="text-[#5E5B55] font-normal truncate">
                                {goodie.origin}
                              </span>
                            </div>

                            <h3 className="font-serif text-base font-semibold text-[#2B2B2B] mt-1">
                              {goodie.name}
                            </h3>

                            <p className="text-xs text-[#5E5B55] mt-1.5 leading-relaxed">
                              {goodie.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#EFECE3] flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-[#1E3A5F] tabular-nums">
                              {formatINR(goodie.price)}
                            </span>

                            {qty === 0 ? (
                              <button
                                type="button"
                                disabled={isBoxFull}
                                onClick={() => handleAddGoodie(goodie.id)}
                                className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                                  isBoxFull
                                    ? 'bg-[#EFECE3] text-[#5E5B55] cursor-not-allowed'
                                    : 'bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] cursor-pointer'
                                }`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                                Add to Box
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-2 border border-[#1E3A5F] rounded-lg px-1.5 py-1 bg-[#F9F7F2]">
                                <button
                                  type="button"
                                  onClick={() => handleDecrementGoodie(goodie.id)}
                                  aria-label={`Remove one ${goodie.name}`}
                                  className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#EFECE3] text-[#2B2B2B] cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-xs font-semibold text-[#1E3A5F] tabular-nums w-4 text-center">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  disabled={isBoxFull}
                                  onClick={() => handleAddGoodie(goodie.id)}
                                  aria-label={`Add one more ${goodie.name}`}
                                  className={`w-6 h-6 flex items-center justify-center rounded ${
                                    isBoxFull
                                      ? 'text-[#5E5B55]/40 cursor-not-allowed'
                                      : 'hover:bg-[#EFECE3] text-[#2B2B2B] cursor-pointer'
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] hover:border-[#1E3A5F] text-sm font-medium text-[#2B2B2B] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Boxes
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-6 py-3 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    Add Personal Touch
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Personal Touch & Corporate Sleeve */}
            {step === 3 && (
              <div className="space-y-8 bg-[#FFFFFF] rounded-2xl border border-[#E4DFD3] p-6 sm:p-8">
                {/* Greeting Card Picker */}
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1E3A5F]">
                    Select a Keepsake Greeting Card
                  </h3>
                  <p className="text-xs text-[#5E5B55] mt-1">
                    Illustrated textured cards printed with your message—including complimentary plantable botanical editions.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    {GREETING_CARDS.map((card) => {
                      const active = selectedCard.id === card.id;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => setSelectedCard(card)}
                          className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-[#1E3A5F] bg-[#F9F7F2] ring-1 ring-[#1E3A5F]'
                              : 'border-[#E4DFD3] hover:border-[#1E3A5F]/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="w-4 h-4 rounded-sm shrink-0 border border-black/10"
                                style={{ backgroundColor: card.motifColor }}
                                aria-hidden="true"
                              />
                              <span className="text-sm font-semibold text-[#2B2B2B]">
                                {card.name}
                              </span>
                            </div>
                            <span className="text-xs font-medium text-[#1E3A5F] tabular-nums whitespace-nowrap">
                              {card.price === 0 ? 'Included' : `+${formatINR(card.price)}`}
                            </span>
                          </div>
                          <p className="text-xs text-[#5F7A61] mt-1.5 font-medium">
                            {card.finish}
                          </p>
                          <p className="text-xs text-[#5E5B55] mt-1 leading-relaxed">
                            {card.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Greeting Message + Live Card Preview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#EFECE3]">
                  <div className="space-y-4">
                    <h4 className="font-serif text-lg font-semibold text-[#1E3A5F]">
                      Compose Your Note
                    </h4>
                    <div>
                      <label
                        htmlFor="hamper-recipient"
                        className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                      >
                        Recipient Name
                      </label>
                      <input
                        id="hamper-recipient"
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="e.g., Meera & Aarav"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B] placeholder:text-[#5E5B55]/60"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="hamper-message"
                          className="block text-xs font-medium text-[#2B2B2B]"
                        >
                          Personal Gift Note
                        </label>
                        <span className="text-[11px] text-[#5E5B55] tabular-nums">
                          {message.length}/180
                        </span>
                      </div>
                      <textarea
                        id="hamper-message"
                        rows={4}
                        maxLength={180}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write a personal note to be letterpress-printed on your card..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B] placeholder:text-[#5E5B55]/60 resize-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="hamper-sender"
                        className="block text-xs font-medium text-[#2B2B2B] mb-1.5"
                      >
                        Sign Off / From
                      </label>
                      <input
                        id="hamper-sender"
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="e.g., Warmly, Kabir"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] text-sm text-[#2B2B2B] placeholder:text-[#5E5B55]/60"
                      />
                    </div>
                  </div>

                  {/* Live Card Preview */}
                  <div className="flex flex-col justify-between">
                    <p className="text-xs font-medium text-[#5E5B55] mb-2">
                      Live Greeting Card Preview
                    </p>
                    <div
                      className="flex-1 rounded-xl p-6 bg-[#FAF6EE] border flex flex-col justify-between relative overflow-hidden min-h-[250px]"
                      style={{ borderColor: `${selectedCard.motifColor}55` }}
                    >
                      <div
                        className="absolute inset-0 pointer-events-none opacity-20"
                        style={{
                          backgroundImage:
                            'radial-gradient(#5F7A61 0.8px, transparent 0.8px), radial-gradient(#C86D51 0.8px, transparent 0.8px)',
                          backgroundSize: '26px 26px',
                          backgroundPosition: '0 0, 13px 13px',
                        }}
                      />

                      <div
                        className="relative z-10 flex items-center justify-between border-b pb-3"
                        style={{ borderColor: `${selectedCard.motifColor}25` }}
                      >
                        <FluteLeafLogo className="w-6 h-6" />
                        <span
                          className="text-[11px] font-medium"
                          style={{ color: selectedCard.motifColor }}
                        >
                          The Blue Flute
                        </span>
                      </div>

                      <div className="relative z-10 my-5 space-y-2.5">
                        <p className="font-serif text-base font-medium text-[#1E3A5F]">
                          {recipientName.trim() || 'Dear Friend'},
                        </p>
                        <p className="font-serif italic text-sm leading-relaxed text-[#2B2B2B] break-words">
                          “{message.trim() || 'Wishing you warmth, joy, and memorable moments ahead.'}”
                        </p>
                      </div>

                      <div
                        className="relative z-10 pt-3 border-t flex items-center justify-between"
                        style={{ borderColor: `${selectedCard.motifColor}25` }}
                      >
                        <p className="font-serif text-sm font-medium text-[#1E3A5F]">
                          — {senderName.trim() || 'With Warmth'}
                        </p>
                        <span className="text-[10px] text-[#5E5B55]">
                          {selectedCard.finish.split('·')[0].trim()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Corporate Branding / Custom Logo Sleeve Upload */}
                <div className="pt-6 border-t border-[#EFECE3]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-serif text-lg font-semibold text-[#1E3A5F]">
                        Custom Logo & Branded Ribbon Sleeve
                      </h4>
                      <p className="text-xs text-[#5E5B55] mt-1">
                        Add a bespoke printed belly band or engraved box lid for corporate or wedding gifting (+{formatINR(CORPORATE_SLEEVE_FEE)} per box).
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={corporateBranding}
                      onClick={() => setCorporateBranding((prev) => !prev)}
                      className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        corporateBranding
                          ? 'bg-[#1E3A5F] text-[#F9F7F2] border-[#1E3A5F]'
                          : 'bg-[#F9F7F2] text-[#2B2B2B] border-[#E4DFD3] hover:border-[#1E3A5F]'
                      }`}
                    >
                      {corporateBranding ? 'Custom Branding Enabled' : 'Add Branded Sleeve'}
                    </button>
                  </div>

                  {corporateBranding && (
                    <div className="mt-4 p-4 rounded-xl bg-[#F9F7F2] border border-[#E4DFD3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        {corporateLogoPreview ? (
                          <img
                            src={corporateLogoPreview}
                            alt="Uploaded company logo preview"
                            className="w-12 h-12 rounded-lg object-contain bg-white border border-[#E4DFD3] p-1"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-[#EFECE3] flex items-center justify-center text-[#1E3A5F]">
                            <Upload className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-[#2B2B2B]">
                            {corporateLogoName || 'Upload Company Logo or Event Monogram'}
                          </p>
                          <p className="text-xs text-[#5E5B55]">
                            PNG, SVG, or JPG — crisp print on woven indigo cotton sleeve or lid engraving.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                          id="corporate-logo-upload"
                        />
                        <label
                          htmlFor="corporate-logo-upload"
                          className="px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#1E3A5F]/40 hover:border-[#1E3A5F] text-xs font-medium text-[#1E3A5F] cursor-pointer whitespace-nowrap"
                        >
                          {corporateLogoName ? 'Replace File' : 'Upload Logo'}
                        </label>
                        {corporateLogoName && (
                          <button
                            type="button"
                            onClick={handleClearLogo}
                            aria-label="Remove uploaded logo"
                            className="p-2 rounded-lg text-[#5E5B55] hover:text-[#C86D51] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#F9F7F2] hover:border-[#1E3A5F] text-sm font-medium text-[#2B2B2B] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Gifts
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Columns: Sticky "Your Box Summary" Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E4DFD3] p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EFECE3]">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#1E3A5F]" />
                  <h3 className="font-serif text-xl font-semibold text-[#1E3A5F]">
                    Your Box Summary
                  </h3>
                </div>
                <span className="text-xs font-medium text-[#5E5B55] tabular-nums">
                  {totalItemCount}/{selectedBox.capacity} filled
                </span>
              </div>

              {/* Box Capacity Meter */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#5E5B55]">Box Capacity</span>
                  <span className="font-medium text-[#2B2B2B] tabular-nums">
                    {capacityPercent}% full
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#EFECE3] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isBoxFull ? 'bg-[#C86D51]' : 'bg-[#1E3A5F]'
                    }`}
                    style={{ width: `${capacityPercent}%` }}
                  />
                </div>
              </div>

              {/* Selected Vessel Row */}
              <div className="flex items-start justify-between gap-3 text-sm pt-1">
                <div>
                  <p className="text-xs text-[#5E5B55]">Keepsake Box</p>
                  <p className="font-medium text-[#2B2B2B]">{selectedBox.name}</p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs text-[#1E3A5F] hover:underline mt-0.5 cursor-pointer"
                  >
                    Change box
                  </button>
                </div>
                <span className="font-medium text-[#2B2B2B] tabular-nums shrink-0">
                  {formatINR(selectedBox.price)}
                </span>
              </div>

              {/* Selected Goodies List */}
              <div className="pt-4 border-t border-[#EFECE3] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#5E5B55]">
                    Selected Gifts ({totalItemCount})
                  </p>
                  {step !== 2 && (
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs text-[#1E3A5F] hover:underline cursor-pointer"
                    >
                      Edit items
                    </button>
                  )}
                </div>

                {goodieEntries.length === 0 ? (
                  <p className="text-xs text-[#5E5B55] italic py-2">
                    Your box is empty. Hand-pick gifts in Step 2 to bring your hamper together.
                  </p>
                ) : (
                  <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {goodieEntries.map(({ goodie, quantity }) => (
                      <li
                        key={goodie.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#2B2B2B] truncate">
                            {goodie.name}
                          </p>
                          <p className="text-[#5E5B55] tabular-nums">
                            {quantity} × {formatINR(goodie.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-semibold text-[#2B2B2B] tabular-nums">
                            {formatINR(goodie.price * quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDecrementGoodie(goodie.id)}
                            aria-label={`Remove ${goodie.name}`}
                            className="p-1 text-[#5E5B55] hover:text-[#C86D51] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Personal Touch & Branding Summary */}
              <div className="pt-4 border-t border-[#EFECE3] space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5E5B55] truncate">
                    Card: {selectedCard.name}
                  </span>
                  <span className="font-medium text-[#2B2B2B] tabular-nums shrink-0">
                    {selectedCard.price === 0 ? 'Free' : formatINR(selectedCard.price)}
                  </span>
                </div>

                {corporateBranding && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5E5B55] truncate">
                      Branded Sleeve{corporateLogoName ? ` (${corporateLogoName})` : ''}
                    </span>
                    <span className="font-medium text-[#2B2B2B] tabular-nums shrink-0">
                      {formatINR(CORPORATE_SLEEVE_FEE)}
                    </span>
                  </div>
                )}
              </div>

              {/* Quiet Plant-a-Tree Signature Line */}
              <div className="pt-4 border-t border-[#EFECE3] text-xs text-[#5F7A61] font-medium flex items-center gap-2">
                <Sprout className="w-4 h-4 shrink-0" />
                <span>1 Native Tree Planted with This Gift Box</span>
              </div>

              {/* Dynamic Total Price & CTA */}
              <div className="pt-4 border-t border-[#E4DFD3] space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-[#5E5B55]">
                    Estimated Box Total
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#1E3A5F] tabular-nums">
                    {formatINR(totalPrice)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitHamper}
                  className={`w-full py-3.5 px-5 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
                    justAdded
                      ? 'bg-[#5F7A61] text-[#F9F7F2]'
                      : 'bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added Custom Box to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      Add Custom Box to Bag
                    </>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
