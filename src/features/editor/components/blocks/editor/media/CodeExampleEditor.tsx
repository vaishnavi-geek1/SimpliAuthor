import { Block, CodeExampleContent } from '@/types/course';
import { BlockEditorProps } from '../registry';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

const CodeExampleEditor: React.FC<BlockEditorProps> = ({ block, onBlockUpdate }) => {
    const content = block.content as CodeExampleContent;

    const templates = [
        {
            label: 'HTML',
            code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>Title</title>\n  </head>\n  <body>\n    <h1>Hello World</h1>\n  </body>\n</html>`
        },
        {
            label: 'JavaScript',
            code: `function helloWorld() {\n  console.log("Hello, world!");\n}\n\nhelloWorld();`
        },
        {
            label: 'CSS',
            code: `body {\n  margin: 0;\n  padding: 0;\n  font-family: sans-serif;\n  background-color: #f4f4f4;\n}`
        }
    ];

    const handleChange = (newContent: Partial<CodeExampleContent>) => {
        onBlockUpdate({
            ...block,
            content: { ...content, ...newContent }
        });
    };

    return (
        <div className="space-y-6 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
            <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                    <Label htmlFor="code-content" className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        Source Code
                    </Label>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter mr-1">Quick Templates:</span>
                        {templates.map(t => (
                            <button
                                key={t.label}
                                onClick={() => handleChange({ code: t.code })}
                                className="text-[10px] px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 hover:border-emerald-500/50 transition-all text-slate-600"
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="group relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-xl transition-all focus-within:ring-2 focus-within:ring-emerald-500/20">
                    {/* Terminal Header */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800/50">
                        <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/40 group-hover:bg-red-500/80 transition-colors"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40 group-hover:bg-amber-500/80 transition-colors"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40 group-hover:bg-emerald-500/80 transition-colors"></div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">bash</span>
                        </div>
                    </div>

                    <Textarea
                        id="code-content"
                        placeholder="// Type or paste your code here..."
                        value={content.code || ''}
                        onChange={(e) => handleChange({ code: e.target.value })}
                        className="min-h-[300px] w-full font-mono text-sm bg-transparent border-none text-emerald-400 placeholder:text-slate-700 focus-visible:ring-0 focus-visible:ring-offset-0 resize-none p-6 selection:bg-emerald-500/30"
                        spellCheck={false}
                    />

                    {/* Terminal Footer */}
                    <div className="px-4 py-1.5 bg-slate-900/50 border-t border-slate-800/50 flex justify-end">
                        <span className="text-[9px] font-mono text-slate-600">UTF-8</span>
                    </div>
                </div>
                <p className="text-xs text-slate-400 px-1 italic">
                    Press <kbd className="px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-sans not-italic shadow-sm">Tab</kbd> to indent.
                </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200/60">
                <Label htmlFor="supporting-text" className="text-sm font-bold text-slate-800">
                    Supporting Text
                </Label>
                <Input
                    id="supporting-text"
                    placeholder="Briefly explain this code snippet..."
                    value={content.supportingText || ''}
                    onChange={(e) => handleChange({ supportingText: e.target.value })}
                    className="bg-white border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-lg h-11"
                />
            </div>
        </div>
    );
};

export default CodeExampleEditor;
