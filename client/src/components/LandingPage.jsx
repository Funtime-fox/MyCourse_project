import { useState } from 'react';
import { PlayCircle, Check, ChevronDown, ChevronUp } from 'lucide-react';

export default function LandingPage({ 
    course, onEnroll, isEnrolled, isEditing = false, 
    onUpdateBlock, activeBlockIndex, onSelectBlock 
}) {
    const [openFaq, setOpenFaq] = useState(null);

    const globalColors = course.landing_config?.colors || {
        primary: '#85CED1',
        accent: '#000000',
        text: '#000000'
    };

    const blocks = course.landing_config?.blocks || [];

    const getContrastColor = (hex) => {
        if (!hex) return '#000000';
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return (yiq >= 128) ? '#000000' : '#ffffff';
    };

    const updateText = (blockIndex, path, newValue) => {
        if (!isEditing || !onUpdateBlock) return;
        onUpdateBlock(blockIndex, path, newValue);
    };

    return (
        <div className={`w-full bg-white font-sans text-gray-900 ${isEditing ? 'pb-20' : ''}`}>
            {blocks.map((block, index) => {
                const isActive = isEditing && activeBlockIndex === index;
                
                const localStyles = block.styles || {};
                const bgColor = localStyles.bgColor || (block.type === 'hero' ? '#000000' : (block.type === 'banner' ? '#111827' : '#ffffff'));
                const bgImage = localStyles.bgImage || '';
                const textColor = localStyles.textColor || (block.type === 'hero' || block.type === 'banner' ? globalColors.text : globalColors.accent);
                const primaryColor = localStyles.primaryColor || globalColors.primary;
                const primaryTextColor = getContrastColor(primaryColor);

                const handleBlockClick = (e) => {
                    if (!isEditing) return;
                    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('input')) return;
                    onSelectBlock(index);
                };

                const blockWrapperClass = isEditing 
                    ? `relative group border-2 transition-all cursor-pointer ${isActive ? 'border-brand-main shadow-2xl z-10' : 'border-transparent hover:border-brand-main/50'}` 
                    : '';

                const sectionStyle = {
                    backgroundColor: bgColor,
                    backgroundImage: bgImage ? `url(${bgImage})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                };

                // 1. HERO
                if (block.type === 'hero') {
                    return (
                        <section 
                            key={index} 
                            onClick={handleBlockClick}
                            className={`relative w-full min-h-[80vh] flex items-center justify-center overflow-hidden ${blockWrapperClass}`}
                            style={sectionStyle}
                        >
                            {!bgImage && block.image && (
                                <img src={block.image} alt="cover" className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none" />
                            )}
                            <div className="relative z-10 max-w-5xl mx-auto text-center px-6 py-20 flex flex-col items-center">
                                <h1 
                                    className="text-5xl lg:text-7xl font-bold mb-6 tracking-tight leading-tight outline-none focus:bg-white/10 rounded w-full"
                                    style={{ color: textColor }}
                                    contentEditable={isEditing}
                                    suppressContentEditableWarning
                                    onBlur={(e) => updateText(index, 'title', e.target.innerText)}
                                >
                                    {block.title}
                                </h1>
                                <p 
                                    className="text-xl lg:text-2xl mb-10 max-w-3xl mx-auto opacity-90 outline-none focus:bg-white/10 rounded w-full"
                                    style={{ color: textColor }}
                                    contentEditable={isEditing}
                                    suppressContentEditableWarning
                                    onBlur={(e) => updateText(index, 'subtitle', e.target.innerText)}
                                >
                                    {block.subtitle}
                                </p>
                                
                                {/* Кнопка теперь отображается всегда (кроме режима редактирования) */}
                                {!isEditing && (
                                    <button 
                                        onClick={onEnroll} 
                                        className="px-12 py-4 rounded-xl font-bold text-lg transition-transform hover:scale-105 shadow-xl"
                                        style={{ backgroundColor: primaryColor, color: primaryTextColor }}
                                    >
                                        {isEnrolled 
                                            ? 'Перейти к урокам' 
                                            : `Записаться на курс ${course.price > 0 ? `за ${course.price} ${course.currency || '₽'}` : ''}`
                                        }
                                    </button>
                                )}
                            </div>
                        </section>
                    );
                }

                // 2. FEATURES / PROGRAM
                if (block.type === 'features' || block.type === 'program') {
                    const isProgram = block.type === 'program';
                    return (
                        <section 
                            key={index} 
                            onClick={handleBlockClick}
                            className={`py-24 px-6 ${blockWrapperClass}`}
                            style={sectionStyle}
                        >
                            <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-12">
                                <div className="md:w-1/3">
                                    <h2 
                                        className="text-3xl lg:text-4xl font-bold mb-4 outline-none focus:bg-black/5 rounded"
                                        style={{ color: textColor }}
                                        contentEditable={isEditing}
                                        suppressContentEditableWarning
                                        onBlur={(e) => updateText(index, 'title', e.target.innerText)}
                                    >
                                        {block.title || (isProgram ? 'Программа курса' : 'Для кого этот курс?')}
                                    </h2>
                                </div>
                                <div className="md:w-2/3">
                                    <ul className="space-y-6">
                                        {block.items.map((item, i) => (
                                            <li key={i} className="flex items-start gap-4">
                                                <span 
                                                    className="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center mt-0.5"
                                                    style={{ backgroundColor: primaryColor, color: primaryTextColor }}
                                                >
                                                    <Check size={16} strokeWidth={3} />
                                                </span>
                                                <span 
                                                    className="text-lg font-medium outline-none focus:bg-black/5 rounded flex-1"
                                                    style={{ color: textColor }}
                                                    contentEditable={isEditing}
                                                    suppressContentEditableWarning
                                                    onBlur={(e) => updateText(index, `items.${i}`, e.target.innerText)}
                                                >
                                                    {item}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </section>
                    );
                }

                // 3. BANNER
                if (block.type === 'banner') {
                    return (
                        <section 
                            key={index} 
                            onClick={handleBlockClick}
                            className={`relative py-32 flex items-center justify-center overflow-hidden ${blockWrapperClass}`}
                            style={sectionStyle}
                        >
                            {!bgImage && block.image && <img src={block.image} className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none" />}
                            <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
                                <h2 
                                    className="text-4xl lg:text-5xl font-bold leading-tight outline-none focus:bg-white/10 rounded"
                                    style={{ color: textColor }}
                                    contentEditable={isEditing}
                                    suppressContentEditableWarning
                                    onBlur={(e) => updateText(index, 'title', e.target.innerText)}
                                >
                                    {block.title}
                                </h2>
                            </div>
                        </section>
                    );
                }

                // 4. WHY (3 карточки)
                if (block.type === 'why') {
                    return (
                        <section 
                            key={index} 
                            onClick={handleBlockClick}
                            className={`relative py-24 px-6 overflow-hidden ${blockWrapperClass}`}
                            style={sectionStyle}
                        >
                            <div className="relative z-10 max-w-6xl mx-auto">
                                <h2 
                                    className="text-3xl lg:text-4xl font-bold text-center mb-16 outline-none focus:bg-black/5 rounded"
                                    style={{ color: textColor }}
                                    contentEditable={isEditing}
                                    suppressContentEditableWarning
                                    onBlur={(e) => updateText(index, 'title', e.target.innerText)}
                                >
                                    {block.title || 'Почему этот курс?'}
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    {block.items.map((item, i) => (
                                        <div key={i} className="bg-white p-10 rounded-xl shadow-lg text-center border border-gray-100 flex flex-col items-center">
                                            <div 
                                                className="w-12 h-12 rounded-full flex items-center justify-center mb-6"
                                                style={{ backgroundColor: primaryColor, color: primaryTextColor }}
                                            >
                                                <Check size={24} strokeWidth={2.5} />
                                            </div>
                                            <h3 
                                                className="text-xl font-bold mb-4 outline-none focus:bg-gray-100 rounded"
                                                contentEditable={isEditing}
                                                suppressContentEditableWarning
                                                onBlur={(e) => updateText(index, `items.${i}.title`, e.target.innerText)}
                                            >
                                                {item.title}
                                            </h3>
                                            <p 
                                                className="text-gray-600 leading-relaxed text-sm outline-none focus:bg-gray-100 rounded"
                                                contentEditable={isEditing}
                                                suppressContentEditableWarning
                                                onBlur={(e) => updateText(index, `items.${i}.text`, e.target.innerText)}
                                            >
                                                {item.text}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    );
                }

                // 5. PRICING
                if (block.type === 'pricing') {
                    return (
                        <section 
                            key={index} 
                            onClick={handleBlockClick}
                            className={`py-24 px-6 ${blockWrapperClass}`}
                            style={sectionStyle}
                        >
                            <div className="max-w-5xl mx-auto">
                                <div className="text-center mb-16">
                                    <h2 
                                        className="text-4xl font-bold mb-4 outline-none focus:bg-black/5 rounded"
                                        style={{ color: textColor }}
                                        contentEditable={isEditing}
                                        suppressContentEditableWarning
                                        onBlur={(e) => updateText(index, 'title', e.target.innerText)}
                                    >
                                        {block.title || 'Тарифные планы'}
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-gray-200 rounded-lg overflow-hidden bg-white">
                                    {block.plans.map((plan, pIdx) => (
                                        <div key={pIdx} className={`flex flex-col ${pIdx === 1 ? 'bg-gray-50' : 'bg-white'}`}>
                                            <div className="p-6 text-center border-b border-gray-200 bg-gray-50">
                                                <h3 
                                                    className="font-bold text-lg uppercase outline-none focus:bg-gray-100 rounded"
                                                    contentEditable={isEditing}
                                                    suppressContentEditableWarning
                                                    onBlur={(e) => updateText(index, `plans.${pIdx}.name`, e.target.innerText)}
                                                >
                                                    {plan.name}
                                                </h3>
                                            </div>
                                            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                                <ul className="space-y-4 text-sm text-gray-700">
                                                    {plan.features.map((feat, fIdx) => (
                                                        <li key={fIdx} className="text-center border-b border-gray-100 pb-3">
                                                            <span
                                                                className="outline-none focus:bg-gray-100 rounded block"
                                                                contentEditable={isEditing}
                                                                suppressContentEditableWarning
                                                                onBlur={(e) => updateText(index, `plans.${pIdx}.features.${fIdx}`, e.target.innerText)}
                                                            >
                                                                {feat}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                <button 
                                                    onClick={onEnroll} 
                                                    className="mt-6 w-full py-3 font-bold rounded transition-colors"
                                                    style={{ backgroundColor: primaryColor, color: primaryTextColor }}
                                                >
                                                    {isEnrolled ? 'Перейти к урокам' : 'Выбрать тариф'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    );
                }

                // 6. FAQ
                if (block.type === 'faq') {
                    return (
                        <section 
                            key={index} 
                            onClick={handleBlockClick}
                            className={`py-24 px-6 ${blockWrapperClass}`}
                            style={sectionStyle}
                        >
                            <div className="max-w-3xl mx-auto">
                                <h2 className="text-3xl font-bold mb-12" style={{ color: textColor }}>FAQ</h2>
                                <div className="space-y-6">
                                    {block.items.map((item, fIdx) => (
                                        <div key={fIdx} className="border-b border-gray-200 pb-6">
                                            <div className="w-full flex justify-between items-center text-left">
                                                <span 
                                                    className="font-bold text-lg outline-none focus:bg-black/5 rounded flex-1"
                                                    style={{ color: textColor }}
                                                    contentEditable={isEditing}
                                                    suppressContentEditableWarning
                                                    onBlur={(e) => updateText(index, `items.${fIdx}.question`, e.target.innerText)}
                                                >
                                                    {item.question}
                                                </span>
                                                <button 
                                                    onClick={() => setOpenFaq(openFaq === fIdx ? null : fIdx)}
                                                    className="ml-4 focus:outline-none"
                                                    style={{ color: primaryColor }}
                                                >
                                                    {openFaq === fIdx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                                </button>
                                            </div>
                                            {(openFaq === fIdx || isEditing) && (
                                                <div 
                                                    className="mt-4 leading-relaxed pr-8 outline-none focus:bg-black/5 rounded"
                                                    style={{ color: textColor, opacity: 0.8 }}
                                                    contentEditable={isEditing}
                                                    suppressContentEditableWarning
                                                    onBlur={(e) => updateText(index, `items.${fIdx}.answer`, e.target.innerText)}
                                                >
                                                    {item.answer}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    );
                }

                return null;
            })}
        </div>
    );
}