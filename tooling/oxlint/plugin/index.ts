import { eslintCompatPlugin } from '@oxlint/plugins'

import { requireDefineAcmeConfigRule } from './rules/require-define-acme-config.ts'
import { requireExplicitUserColumnsRule } from './rules/require-explicit-user-columns.ts'

export default eslintCompatPlugin({
  meta: { name: 'acme' },
  rules: {
    'require-define-acme-config': requireDefineAcmeConfigRule,
    'require-explicit-user-columns': requireExplicitUserColumnsRule,
  },
})
