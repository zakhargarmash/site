UPDATE site_content
SET body=json_set(body,'$.profile.name','Zakhar Garmash',
 '$.profile.badgeTitle',CASE WHEN json_extract(body,'$.profile.badgeTitle')='Шитпост-машина' THEN 'Zakhar Garmash' ELSE json_extract(body,'$.profile.badgeTitle') END),revision=revision+1
WHERE id=1;
INSERT INTO content_versions(revision,body,created_at)
SELECT revision,body,strftime('%Y-%m-%dT%H:%M:%fZ','now') FROM site_content WHERE id=1;
