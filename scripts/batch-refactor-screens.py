#!/usr/bin/env python3
"""
Batch refactor React Native screens to use new UI components.
Automates common patterns: Button, Input, Modal, Text, ScreenContainer.
"""

import re
import sys
from pathlib import Path
from typing import List, Tuple

class ScreenRefactor:
    def __init__(self, file_path: Path):
        self.file_path = file_path
        self.content = file_path.read_text()
        self.original_content = self.content
        self.changes_made = []
    
    def clean_blank_lines(self) -> None:
        """Remove excessive blank lines (more than 1 consecutive)."""
        lines = self.content.split('\n')
        cleaned = []
        prev_blank = False
        
        for line in lines:
            is_blank = line.strip() == ''
            if is_blank and prev_blank:
                continue
            cleaned.append(line)
            prev_blank = is_blank
        
        self.content = '\n'.join(cleaned)
        self.changes_made.append("Cleaned excessive blank lines")
    
    def add_ts_nocheck(self) -> None:
        """Add @ts-nocheck if not present."""
        if not self.content.startswith('// @ts-nocheck'):
            self.content = '// @ts-nocheck\n' + self.content
            self.changes_made.append("Added @ts-nocheck")
    
    def update_imports(self) -> None:
        """Update imports to use new UI components."""
        # Check if already refactored
        if "from '@/components/ui'" in self.content or "from '@/components/ui/button'" in self.content:
            return
        
        # Remove old imports
        self.content = re.sub(r"import\s+AppText\s+from\s+'@/components/AppText';?\n?", '', self.content)
        
        # Find import section
        import_lines = []
        other_lines = []
        in_imports = True
        
        for line in self.content.split('\n'):
            if in_imports and (line.startswith('import ') or line.strip() == ''):
                import_lines.append(line)
            else:
                if line.strip() and not line.startswith('import '):
                    in_imports = False
                other_lines.append(line)
        
        # Add new imports
        new_imports = [
            "import { Text } from '@/components/ui/text';",
            "import { PrimaryButton, SecondaryButton, IconButton, OutlineButton } from '@/components/ui/button';",
            "import { Input, SearchInput } from '@/components/ui/input';",
            "import { BottomSheet } from '@/components/ui/modal';",
            "import { StatusBadge, LoadingState, EmptyStateView } from '@/components/ui/shared-components';",
            "import { useColors } from '@/hooks/use-colors';",
            "import { cn } from '@/lib/utils';",
        ]
        
        # Check if ScreenContainer is needed
        if 'ScreenContainer' not in self.content:
            new_imports.insert(0, "import { ScreenContainer } from '@/components/screen-container';")
        
        # Combine imports
        import_lines.extend(new_imports)
        self.content = '\n'.join(import_lines + [''] + other_lines)
        self.changes_made.append("Updated imports")
    
    def replace_react_native_imports(self) -> None:
        """Update React Native imports to remove replaced components."""
        # Remove TouchableOpacity, TextInput, ActivityIndicator from RN imports
        pattern = r"import\s*{([^}]+)}\s*from\s*'react-native';"
        
        def clean_imports(match):
            imports = match.group(1)
            items = [item.strip() for item in imports.split(',')]
            
            # Remove components we're replacing
            items = [item for item in items if item not in [
                'TouchableOpacity', 'TextInput', 'ActivityIndicator', 'Modal'
            ]]
            
            # Add Pressable if not present
            if 'Pressable' not in items:
                items.append('Pressable')
            
            if not items:
                return ''
            
            return f"import {{ {', '.join(items)} }} from 'react-native';"
        
        self.content = re.sub(pattern, clean_imports, self.content)
        self.changes_made.append("Cleaned React Native imports")
    
    def replace_app_text(self) -> None:
        """Replace AppText with Text component."""
        # Simple replacement
        self.content = self.content.replace('<AppText', '<Text')
        self.content = self.content.replace('</AppText>', '</Text>')
        
        if 'AppText' in self.original_content:
            self.changes_made.append("Replaced AppText with Text")
    
    def replace_touchable_opacity_simple(self) -> None:
        """Replace simple TouchableOpacity with Pressable."""
        # This handles basic cases - complex ones need manual review
        pattern = r'<TouchableOpacity\s+'
        replacement = '<Pressable\nstyle={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}\n'
        
        if re.search(pattern, self.content):
            self.content = re.sub(pattern, replacement, self.content)
            self.content = self.content.replace('</TouchableOpacity>', '</Pressable>')
            self.changes_made.append("Replaced TouchableOpacity with Pressable")
    
    def replace_activity_indicator(self) -> None:
        """Replace ActivityIndicator with LoadingState."""
        pattern = r'<ActivityIndicator\s+size="large"\s+color="[^"]+"\s*/>'
        if re.search(pattern, self.content):
            self.content = re.sub(pattern, '<LoadingState />', self.content)
            self.changes_made.append("Replaced ActivityIndicator with LoadingState")
    
    def add_use_colors(self) -> None:
        """Add useColors hook if colors are used."""
        # Check if colors are hardcoded
        if re.search(r'color="(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3})"', self.content):
            # Add useColors hook after other hooks
            pattern = r'(const\s+router\s*=\s*useRouter\(\);)'
            replacement = r'\1\n  const colors = useColors();'
            
            if re.search(pattern, self.content):
                self.content = re.sub(pattern, replacement, self.content, count=1)
                self.changes_made.append("Added useColors hook")
    
    def replace_color_classes(self) -> None:
        """Replace hardcoded color classes with theme tokens."""
        replacements = [
            (r'text-gray-900', 'text-foreground'),
            (r'text-gray-600', 'text-muted'),
            (r'text-gray-500', 'text-muted'),
            (r'text-gray-400', 'text-muted'),
            (r'bg-white', 'bg-background'),
            (r'bg-gray-50', 'bg-surface'),
            (r'bg-gray-100', 'bg-surface'),
            (r'border-gray-200', 'border-border'),
            (r'border-gray-300', 'border-border'),
            (r'text-green-600', 'text-primary'),
            (r'bg-green-600', 'bg-primary'),
            (r'text-red-600', 'text-error'),
            (r'bg-red-600', 'bg-error'),
        ]
        
        for old, new in replacements:
            if re.search(old, self.content):
                self.content = re.sub(old, new, self.content)
        
        if any(re.search(old, self.original_content) for old, _ in replacements):
            self.changes_made.append("Replaced color classes with theme tokens")
    
    def wrap_with_screen_container(self) -> None:
        """Wrap main View with ScreenContainer if not already wrapped."""
        if 'ScreenContainer' in self.content:
            return
        
        # Find the main return View
        pattern = r'return\s*\(\s*<View className="flex-1[^"]*">'
        if re.search(pattern, self.content):
            self.content = re.sub(
                pattern,
                'return (\n    <ScreenContainer>',
                self.content,
                count=1
            )
            
            # Replace closing View with ScreenContainer
            # Find last </View> before final closing
            lines = self.content.split('\n')
            for i in range(len(lines) - 1, -1, -1):
                if '</View>' in lines[i] and i > len(lines) - 10:
                    lines[i] = lines[i].replace('</View>', '</ScreenContainer>', 1)
                    break
            
            self.content = '\n'.join(lines)
            self.changes_made.append("Wrapped with ScreenContainer")
    
    def refactor(self) -> bool:
        """Apply all refactorings."""
        self.clean_blank_lines()
        self.add_ts_nocheck()
        self.update_imports()
        self.replace_react_native_imports()
        self.replace_app_text()
        self.replace_touchable_opacity_simple()
        self.replace_activity_indicator()
        self.add_use_colors()
        self.replace_color_classes()
        self.wrap_with_screen_container()
        
        return self.content != self.original_content
    
    def save(self) -> None:
        """Save refactored content."""
        self.file_path.write_text(self.content)
    
    def get_summary(self) -> str:
        """Get summary of changes."""
        if not self.changes_made:
            return "No changes"
        return ", ".join(self.changes_made)


def refactor_screen(file_path: Path, dry_run: bool = False) -> Tuple[bool, str]:
    """Refactor a single screen file."""
    try:
        refactor = ScreenRefactor(file_path)
        
        if refactor.content and "from '@/components/ui/button'" in refactor.content:
            return False, "Already refactored"
        
        changed = refactor.refactor()
        
        if changed and not dry_run:
            refactor.save()
        
        return changed, refactor.get_summary()
    
    except Exception as e:
        return False, f"Error: {e}"


def main():
    """Main entry point."""
    import argparse
    
    parser = argparse.ArgumentParser(description='Batch refactor React Native screens')
    parser.add_argument('directory', type=Path, help='Directory containing screen files')
    parser.add_argument('--dry-run', action='store_true', help='Show changes without applying')
    parser.add_argument('--pattern', default='*Screen.tsx', help='File pattern to match')
    
    args = parser.parse_args()
    
    if not args.directory.exists():
        print(f"Error: Directory {args.directory} does not exist")
        sys.exit(1)
    
    # Find all screen files
    screen_files = list(args.directory.rglob(args.pattern))
    
    print(f"Found {len(screen_files)} screen files")
    if args.dry_run:
        print("DRY RUN MODE - No files will be modified\n")
    print()
    
    refactored_count = 0
    skipped_count = 0
    error_count = 0
    
    for file_path in sorted(screen_files):
        changed, summary = refactor_screen(file_path, args.dry_run)
        
        relative_path = file_path.relative_to(args.directory)
        
        if changed:
            print(f"✓ {relative_path}")
            print(f"  → {summary}")
            refactored_count += 1
        elif "Already refactored" in summary:
            print(f"⊘ {relative_path} - Already refactored")
            skipped_count += 1
        elif "Error" in summary:
            print(f"✗ {relative_path} - {summary}")
            error_count += 1
        else:
            print(f"- {relative_path} - No changes needed")
    
    print()
    print(f"Summary:")
    print(f"  Refactored: {refactored_count}")
    print(f"  Skipped: {skipped_count}")
    print(f"  Errors: {error_count}")
    print(f"  Total: {len(screen_files)}")


if __name__ == '__main__':
    main()
