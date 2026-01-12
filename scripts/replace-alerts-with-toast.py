#!/usr/bin/env python3
"""
Batch replace Alert.alert() with Toast notifications across all screens.
"""
import re
from pathlib import Path

# Find all screen files
screen_files = list(Path('/home/ubuntu/taapp/app').rglob('*Screen.tsx'))

stats = {
    'files_modified': 0,
    'alerts_replaced': 0,
    'files_with_errors': []
}

for file_path in screen_files:
    try:
        content = file_path.read_text()
        original_content = content
        
        # Skip if no Alert.alert
        if 'Alert.alert' not in content:
            continue
        
        # Add useToast import if not present
        if 'useToast' not in content:
            # Find the last import from @/
            import_pattern = r"(import .+ from '@/[^']+';)"
            imports = list(re.finditer(import_pattern, content))
            if imports:
                last_import = imports[-1]
                insert_pos = last_import.end()
                content = (
                    content[:insert_pos] +
                    "\nimport { useToast } from '@/lib/toast-provider';" +
                    content[insert_pos:]
                )
        
        # Add toast hook in component if not present
        if 'const toast = useToast();' not in content:
            # Find component function
            component_pattern = r'(export default function \w+\([^)]*\) \{[^}]*const router = useRouter\(\);)'
            match = re.search(component_pattern, content)
            if match:
                insert_pos = match.end()
                content = (
                    content[:insert_pos] +
                    "\n  const toast = useToast();" +
                    content[insert_pos:]
                )
        
        # Remove Alert import from react-native
        content = re.sub(
            r'(\bAlert\s*,\s*)',
            '',
            content
        )
        content = re.sub(
            r'(,\s*\bAlert\b)',
            '',
            content
        )
        
        # Replace Alert.alert patterns
        # Pattern 1: Alert.alert('Title', 'Message');
        def replace_simple_alert(match):
            title = match.group(1)
            message = match.group(2)
            
            # Determine toast type based on title
            if any(word in title.lower() for word in ['error', 'fail', 'invalid', 'missing']):
                return f"toast.error({message});"
            elif any(word in title.lower() for word in ['success', 'complete', 'done', 'saved']):
                return f"toast.success({message});"
            elif any(word in title.lower() for word in ['warning', 'caution']):
                return f"toast.warning({message});"
            else:
                return f"toast.info({message});"
        
        content = re.sub(
            r"Alert\.alert\((['\"][^'\"]+['\"])\s*,\s*(['\"][^'\"]+['\"])\);",
            replace_simple_alert,
            content
        )
        
        # Pattern 2: Alert.alert with buttons - convert to toast + action
        # For now, just convert to toast (buttons can be added to toast later if needed)
        content = re.sub(
            r"Alert\.alert\([^,]+,\s*([^,]+),\s*\[[^\]]+\]\);",
            lambda m: f"toast.info({m.group(1)});",
            content
        )
        
        # Pattern 3: Inline Alert.alert in conditionals
        content = re.sub(
            r"Alert\.alert\('Error',\s*([^)]+)\)",
            lambda m: f"toast.error({m.group(1)})",
            content
        )
        content = re.sub(
            r"Alert\.alert\('Success',\s*([^)]+)\)",
            lambda m: f"toast.success({m.group(1)})",
            content
        )
        
        if content != original_content:
            file_path.write_text(content)
            stats['files_modified'] += 1
            alerts_count = original_content.count('Alert.alert')
            stats['alerts_replaced'] += alerts_count
            print(f"✓ {file_path.name}: Replaced {alerts_count} Alert.alert() calls")
        
    except Exception as e:
        stats['files_with_errors'].append(str(file_path))
        print(f"✗ {file_path.name}: {e}")

print(f"\n{'='*60}")
print(f"✓ Files modified: {stats['files_modified']}")
print(f"✓ Alert.alert() calls replaced: {stats['alerts_replaced']}")
if stats['files_with_errors']:
    print(f"✗ Files with errors: {len(stats['files_with_errors'])}")
print(f"{'='*60}")
