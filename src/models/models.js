const connection = require('./connection');


const getDynamicContent = async (slug, language) => {
    try {
        const [rows] = await connection.execute(`
            SELECT
                p.slug,
                cb.content_block_id,
                c.key,
                c.admin_description,
                c.component,
                cv.value,
                cv.alt,
                cv.href,
                cv.gradient_tag,
                cb.order,
                e.element_name,
                t.tag_name
            FROM fir_pages p
            JOIN fir_content_blocks cb ON p.page_id = cb.page_id
            JOIN fir_components c ON cb.component_id = c.component_id
            JOIN fir_content_values cv ON cb.content_block_id = cv.block_id
            LEFT JOIN fir_elements e ON cb.element_id = e.element_id
            LEFT JOIN fir_tags t ON cb.tag_id = t.tag_id
            WHERE p.slug = ? AND cv.language = ?
            ORDER BY cb.order ASC
        `, [slug, language]);

        return rows;
    } catch (error) {
        console.error(error);
    }
}

const registerContact = async (name, company, email, message) => {
    
    try {
        const [result] = await connection.execute(
            `INSERT INTO fir_contacts (name, company, email, message) VALUES (?, ?, ?, ?)`,
            [name, company, email, message]
        );
        return result.insertId;
    } catch (error) {
        console.error('Erro ao registrar contato:', error);
        throw error; 
    }
};


 module.exports = {
    getDynamicContent,
    registerContact
}